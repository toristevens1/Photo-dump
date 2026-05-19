import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { analyzePinterestTrendsPrompt } from '@/lib/prompts'
import type { PinterestTrendReport, CreatorProfile } from '@/types'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const apiKey = user.user_metadata?.anthropic_api_key
    if (!apiKey) {
      return NextResponse.json({ error: 'Anthropic API key not set' }, { status: 400 })
    }

    const pinterestApiKey = user.user_metadata?.pinterest_api_key
    const body = await req.json() as {
      aestheticCategory: string
      creatorProfile: CreatorProfile
    }

    const { aestheticCategory, creatorProfile } = body
    const anthropic = new Anthropic({ apiKey })

    let imageContents: Anthropic.ImageBlockParam[] = []

    if (pinterestApiKey) {
      try {
        const query = encodeURIComponent(`${aestheticCategory} it girl aesthetic 2025`)
        const pinterestRes = await fetch(
          `https://api.pinterest.com/v5/pins?query=${query}&page_size=10`,
          {
            headers: {
              Authorization: `Bearer ${pinterestApiKey}`,
              'Content-Type': 'application/json',
            },
          }
        )
        if (pinterestRes.ok) {
          const data = await pinterestRes.json()
          const pins = data.items ?? []
          const imagePromises = pins.slice(0, 8).map(async (pin: { media?: { images?: { '400x300'?: { url: string } } } }) => {
            const imgUrl = pin.media?.images?.['400x300']?.url
            if (!imgUrl) return null
            try {
              const imgRes = await fetch(imgUrl)
              if (!imgRes.ok) return null
              const buf = await imgRes.arrayBuffer()
              const b64 = Buffer.from(buf).toString('base64')
              return {
                type: 'image' as const,
                source: {
                  type: 'base64' as const,
                  media_type: 'image/jpeg' as const,
                  data: b64,
                },
              }
            } catch {
              return null
            }
          })
          const results = await Promise.all(imagePromises)
          imageContents = results.filter((r): r is Anthropic.ImageBlockParam => r !== null)
        }
      } catch {
        // Pinterest API failed, continue without images
      }
    }

    const messageContent: (Anthropic.ImageBlockParam | Anthropic.TextBlockParam)[] = [
      ...imageContents,
      {
        type: 'text',
        text: imageContents.length > 0
          ? `Here are ${imageContents.length} trending Pinterest pins for the "${aestheticCategory}" aesthetic. ${analyzePinterestTrendsPrompt(aestheticCategory)}`
          : `Based on your knowledge of Pinterest trends for ${aestheticCategory} creators in 2025, ${analyzePinterestTrendsPrompt(aestheticCategory)}`,
      },
    ]

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: messageContent }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const trendReport: PinterestTrendReport = JSON.parse(text)

    return NextResponse.json({ trendReport })
  } catch (err) {
    console.error('analyze-pinterest-trends error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Trend analysis failed' },
      { status: 500 }
    )
  }
}
