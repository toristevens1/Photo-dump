'use client'

import { useState, useRef } from 'react'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { GradientButton } from '@/components/shared/GradientButton'
import { AestheticLoader } from '@/components/shared/AestheticLoader'
import { v4 as uuidv4 } from 'uuid'
import type { ReelVariation } from '@/types'

const STYLE_EMOJIS: Record<string, string> = {
  highlight_reel: '⚡',
  slow_vibe: '🌊',
  story_arc: '🎬',
}

export default function ReelsPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string>('')
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [variations, setVariations] = useState<ReelVariation[]>([])
  const [error, setError] = useState('')

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setVideoFile(file)
    setVariations([])
    setError('')
    const url = URL.createObjectURL(file)
    setVideoPreview(url)
  }

  const handleProcess = async () => {
    if (!videoFile) return
    setProcessing(true)
    setProgress(10)
    setError('')

    const jobId = uuidv4()
    const fd = new FormData()
    fd.append('file', videoFile)
    fd.append('jobId', jobId)

    const progressInterval = setInterval(() => {
      setProgress((p) => Math.min(p + 8, 85))
    }, 3000)

    try {
      const res = await fetch('/api/process-video', {
        method: 'POST',
        body: fd,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Processing failed')
      }

      const data = await res.json()
      setVariations(data.variations)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Processing failed')
    } finally {
      clearInterval(progressInterval)
      setProcessing(false)
    }
  }

  return (
    <PageShell title="Make Reels">
      <div className="space-y-4 py-4">
        <p className="text-sm text-sky-blue-200">
          Upload one video and get 3 different reel styles — ready to post.
        </p>

        {/* Upload zone */}
        <div
          onClick={() => !processing && fileRef.current?.click()}
          className="border-2 border-dashed border-sky-blue-100 rounded-3xl p-6 text-center cursor-pointer hover:border-coral-400 transition-colors bg-white/20"
        >
          {videoPreview ? (
            <video
              src={videoPreview}
              className="w-full max-h-48 rounded-2xl object-cover mx-auto"
              controls
            />
          ) : (
            <>
              <div className="text-4xl mb-2">🎬</div>
              <p className="text-sky-blue-300 font-medium text-sm">Tap to upload your video</p>
              <p className="text-sky-blue-200 text-xs mt-0.5">MP4, MOV, AVI · max 500MB</p>
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>

        {videoFile && !processing && variations.length === 0 && (
          <GradientButton size="lg" onClick={handleProcess}>
            Create 3 Reel Styles ✨
          </GradientButton>
        )}

        {processing && (
          <GlassCard variant="coastal" className="space-y-3">
            <AestheticLoader message="Processing your video into 3 reel styles..." size="sm" />
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-sky-blue-200">
                <span>Processing</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-cream-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-gradient rounded-full transition-all duration-1000"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className="flex gap-2 text-xs text-sky-blue-200">
              <span>⚡ Highlight Reel</span>
              <span>·</span>
              <span>🌊 Slow Vibe</span>
              <span>·</span>
              <span>🎬 Story Arc</span>
            </div>
          </GlassCard>
        )}

        {error && (
          <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
        )}

        {variations.length > 0 && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="font-serif text-lg font-semibold text-sky-blue-300">
              Your 3 Reel Variations
            </h3>
            {variations.map((v) => (
              <GlassCard key={v.id} variant="tan">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{STYLE_EMOJIS[v.style]}</span>
                      <h4 className="font-semibold text-sky-blue-300">{v.styleLabel}</h4>
                    </div>
                    <p className="text-xs text-sky-blue-200 mt-0.5">{v.styleDescription}</p>
                  </div>
                </div>

                <div className="bg-cream-100 rounded-2xl p-3 mb-3">
                  <video
                    src={v.downloadUrl}
                    controls
                    className="w-full rounded-xl max-h-48 object-cover"
                    preload="metadata"
                  />
                </div>

                <div className="bg-sky-blue-100/40 rounded-2xl p-3 mb-3">
                  <p className="text-xs text-sky-blue-300">
                    <span className="font-semibold">🎵 Pacing tip:</span> {v.pacingNote}
                  </p>
                </div>

                <a
                  href={v.downloadUrl}
                  download={`${v.styleLabel.replace(/\s/g, '-').toLowerCase()}.mp4`}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl bg-brand-gradient text-white text-sm font-semibold shadow-coral hover:opacity-90 transition-opacity"
                >
                  ⬇ Download {v.styleLabel}
                </a>
              </GlassCard>
            ))}

            <GradientButton variant="outline" size="md" onClick={() => { setVariations([]); setVideoFile(null); setVideoPreview('') }} className="w-full">
              Process Another Video
            </GradientButton>
          </div>
        )}
      </div>
    </PageShell>
  )
}
