import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { generateCalendarPrompt } from '@/lib/prompts'
import type { CreatorProfile, ContentCalendar, PinterestTrendReport } from '@/types'
import { v4 as uuidv4 } from 'uuid'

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

    const body = await req.json() as {
      duration: 'week' | 'month'
      startDate: string
      creatorProfile: CreatorProfile
      photoLibrarySummary: string
      trendReport: PinterestTrendReport | null
    }

    const { duration, startDate, creatorProfile, photoLibrarySummary, trendReport } = body

    const anthropic = new Anthropic({ apiKey })
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: generateCalendarPrompt(duration, startDate, creatorProfile, photoLibrarySummary, trendReport),
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const parsed = JSON.parse(text)

    const calendar: ContentCalendar = {
      id: uuidv4(),
      duration,
      startDate,
      posts: parsed.posts,
      weeklyThemes: parsed.weeklyThemes ?? [],
      generatedAt: new Date().toISOString(),
    }

    await supabase.from('content_calendars').insert({
      user_id: user.id,
      duration,
      start_date: startDate,
      posts: calendar.posts,
      weekly_themes: calendar.weeklyThemes,
    })

    return NextResponse.json({ calendar })
  } catch (err) {
    console.error('generate-calendar error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Calendar generation failed' },
      { status: 500 }
    )
  }
}
