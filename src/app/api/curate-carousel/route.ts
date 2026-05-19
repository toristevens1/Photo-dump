import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { curateCarouselPrompt } from '@/lib/prompts'
import type { CarouselResult, PhotoAnalysis, CreatorProfile, PinterestTrendReport } from '@/types'
import { v4 as uuidv4 } from 'uuid'

export const maxDuration = 30

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const apiKey = user.user_metadata?.anthropic_api_key
    if (!apiKey) {
      return NextResponse.json({ error: 'Anthropic API key not set' }, { status: 400 })
    }

    const body = await req.json() as {
      vibePrompt: string
      photoAnalyses: Array<{ photoId: string; analysis: PhotoAnalysis }>
      creatorProfile: CreatorProfile | null
      trendReport: PinterestTrendReport | null
      maxSlides: number
    }

    const { vibePrompt, photoAnalyses, creatorProfile, trendReport, maxSlides = 10 } = body

    if (!vibePrompt || !photoAnalyses?.length) {
      return NextResponse.json({ error: 'Missing vibePrompt or photos' }, { status: 400 })
    }

    const anthropic = new Anthropic({ apiKey })
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: curateCarouselPrompt(vibePrompt, photoAnalyses, creatorProfile, trendReport, maxSlides),
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const parsed = JSON.parse(text)

    const carousel: CarouselResult = {
      id: uuidv4(),
      vibePrompt,
      slides: parsed.slides,
      caption: parsed.caption,
      hashtags: parsed.hashtags,
      influencerStyle: parsed.influencerStyle,
      generatedAt: new Date().toISOString(),
    }

    return NextResponse.json({ carousel })
  } catch (err) {
    console.error('curate-carousel error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Curation failed' },
      { status: 500 }
    )
  }
}
