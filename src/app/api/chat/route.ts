import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { chatSystemPrompt } from '@/lib/prompts'
import type { CreatorProfile, ChatContext } from '@/types'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    const apiKey = user.user_metadata?.anthropic_api_key
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Anthropic API key not set' }), { status: 400 })
    }

    const body = await req.json() as {
      messages: Array<{ role: 'user' | 'assistant'; content: string }>
      context: ChatContext
    }

    const { messages, context } = body

    const anthropic = new Anthropic({ apiKey })
    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: chatSystemPrompt(context.creatorProfile, context.recentPhotoSummary, context.calendarSummary),
      messages,
    })

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              const chunk = `data: ${JSON.stringify({ delta: event.delta.text })}\n\n`
              controller.enqueue(encoder.encode(chunk))
            }
          }
          controller.enqueue(encoder.encode('data: {"done":true}\n\n'))
        } catch (err) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'Stream error' })}\n\n`)
          )
        } finally {
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Chat failed' }), { status: 500 })
  }
}
