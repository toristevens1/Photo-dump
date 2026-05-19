import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { promises as fs } from 'fs'
import path from 'path'
import os from 'os'

export const runtime = 'nodejs'
export const maxDuration = 300

async function probeVideo(inputPath: string): Promise<number> {
  const ffmpeg = await import('fluent-ffmpeg')
  return new Promise((resolve, reject) => {
    ffmpeg.default.ffprobe(inputPath, (err, metadata) => {
      if (err) reject(err)
      else resolve(metadata.format.duration ?? 0)
    })
  })
}

async function cutVideo(
  inputPath: string,
  outputPath: string,
  opts: {
    start?: number
    duration?: number
    filterComplex?: string
  }
): Promise<void> {
  const ffmpegStatic = (await import('ffmpeg-static')).default
  const ffmpeg = await import('fluent-ffmpeg')
  if (ffmpegStatic) ffmpeg.default.setFfmpegPath(ffmpegStatic)

  return new Promise((resolve, reject) => {
    let cmd = ffmpeg.default(inputPath)
    if (opts.filterComplex) {
      cmd = cmd.complexFilter(opts.filterComplex).outputOptions(['-map [out]', '-an'])
    } else {
      if (opts.start !== undefined) cmd = cmd.seekInput(opts.start)
      if (opts.duration !== undefined) cmd = cmd.duration(opts.duration)
    }
    cmd
      .output(outputPath)
      .outputOptions(['-c:v libx264', '-preset fast', '-crf 23', '-movflags +faststart'])
      .on('end', () => resolve())
      .on('error', (err: Error) => reject(err))
      .run()
  })
}

export async function POST(req: NextRequest) {
  let jobDir = ''
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const jobId = formData.get('jobId') as string

    if (!file || !jobId) return NextResponse.json({ error: 'Missing file or jobId' }, { status: 400 })

    jobDir = path.join(os.tmpdir(), `photodump-${jobId}`)
    await fs.mkdir(jobDir, { recursive: true })

    const inputPath = path.join(jobDir, `input${path.extname(file.name) || '.mp4'}`)
    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(inputPath, buffer)

    const duration = await probeVideo(inputPath)
    const third = duration / 3

    const reelConfigs = [
      {
        id: 'highlight',
        style: 'highlight_reel' as const,
        styleLabel: 'Highlight Reel',
        styleDescription: 'Best moments, energetic cuts',
        pacingNote: 'Add fast-paced trending audio for max engagement',
        outputFile: 'reel-highlight.mp4',
        start: 0,
        cutDuration: Math.min(30, duration),
        filterComplex: undefined as string | undefined,
      },
      {
        id: 'slow',
        style: 'slow_vibe' as const,
        styleLabel: 'Slow Vibe',
        styleDescription: 'Atmospheric, moody and aesthetic',
        pacingNote: 'Pair with a soft lo-fi or indie track for that dreamy feel',
        outputFile: 'reel-slow.mp4',
        start: third,
        cutDuration: Math.min(45, duration - third),
        filterComplex: undefined as string | undefined,
      },
      {
        id: 'story',
        style: 'story_arc' as const,
        styleLabel: 'Story Arc',
        styleDescription: 'Hook → build → payoff narrative',
        pacingNote: 'Use a trending sound with a drop for the payoff moment',
        outputFile: 'reel-story.mp4',
        start: undefined,
        cutDuration: undefined,
        filterComplex: duration > 30
          ? `[0:v]trim=start=0:end=${Math.min(10, duration * 0.15)},setpts=PTS-STARTPTS[v1];` +
            `[0:v]trim=start=${third - 7}:end=${third + 8},setpts=PTS-STARTPTS[v2];` +
            `[0:v]trim=start=${Math.max(0, duration - 10)}:end=${duration},setpts=PTS-STARTPTS[v3];` +
            `[v1][v2][v3]concat=n=3:v=1:a=0[out]`
          : undefined,
      },
    ]

    await Promise.all(
      reelConfigs.map(async (cfg) => {
        const outputPath = path.join(jobDir, cfg.outputFile)
        await cutVideo(inputPath, outputPath, {
          start: cfg.start,
          duration: cfg.cutDuration,
          filterComplex: cfg.filterComplex,
        })
      })
    )

    const variations = reelConfigs.map((cfg) => ({
      id: cfg.id,
      style: cfg.style,
      styleLabel: cfg.styleLabel,
      styleDescription: cfg.styleDescription,
      downloadUrl: `/api/process-video?jobId=${jobId}&file=${cfg.outputFile}`,
      pacingNote: cfg.pacingNote,
    }))

    return NextResponse.json({ jobId, variations })
  } catch (err) {
    console.error('process-video error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Video processing failed' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const jobId = searchParams.get('jobId')
    const file = searchParams.get('file')

    if (!jobId || !file) return NextResponse.json({ error: 'Missing params' }, { status: 400 })

    const safeFile = path.basename(file)
    const filePath = path.join(os.tmpdir(), `photodump-${jobId}`, safeFile)

    const fileBuffer = await fs.readFile(filePath)
    return new Response(fileBuffer, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="${safeFile}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    })
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }
}
