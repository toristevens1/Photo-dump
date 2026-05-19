import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { buildProfilePrompt } from '@/lib/prompts'
import type { QuizAnswer, PhotoAnalysis, CreatorProfile } from '@/types'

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
      quizAnswers: QuizAnswer[]
      photoAnalyses: PhotoAnalysis[]
      photoCount: number
    }

    const { quizAnswers, photoAnalyses, photoCount } = body

    const anthropic = new Anthropic({ apiKey })
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: buildProfilePrompt(quizAnswers, photoAnalyses, photoCount),
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const profile: CreatorProfile = JSON.parse(text)

    await supabase.from('creator_profiles').upsert({
      user_id: user.id,
      archetype: profile.archetype,
      archetype_label: profile.archetypeLabel,
      archetype_description: profile.archetypeDescription,
      dominant_aesthetics: profile.dominantAesthetics,
      content_pillars: profile.contentPillars,
      posting_personality: profile.postingPersonality,
      photo_library_summary: profile.photoLibrarySummary,
      quiz_answers: quizAnswers,
      updated_at: new Date().toISOString(),
    })

    await supabase.auth.updateUser({
      data: { onboarding_complete: true },
    })

    return NextResponse.json({ profile })
  } catch (err) {
    console.error('build-profile error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Profile build failed' },
      { status: 500 }
    )
  }
}
