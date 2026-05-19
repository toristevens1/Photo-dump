'use client'

import { useState, useRef, useEffect } from 'react'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { GradientButton } from '@/components/shared/GradientButton'
import { useChatStore } from '@/stores/useChatStore'
import { useProfileStore } from '@/stores/useProfileStore'
import { useCalendarStore } from '@/stores/useCalendarStore'
import { createClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { v4 as uuidv4 } from 'uuid'
import type { ChatMessage } from '@/types'
import { useRouter } from 'next/navigation'

const SUGGESTED_PROMPTS = [
  'Give me 5 caption ideas for a golden hour photo',
  'What should I post this week?',
  'How do I grow on Instagram in 2025?',
  'Analyze my feed aesthetic',
  'Best hashtags for my niche',
  'How often should I post Reels?',
]

export default function ChatPage() {
  const router = useRouter()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { messages, isStreaming, addMessage, appendToLastMessage, setIsStreaming, clearMessages } =
    useChatStore()
  const { profile, trendReport } = useProfileStore()
  const { calendar } = useCalendarStore()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || isStreaming) return

    setInput('')

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }
    addMessage(userMsg)

    const assistantMsg: ChatMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isStreaming: true,
    }
    addMessage(assistantMsg)
    setIsStreaming(true)

    const calendarSummary = calendar
      ? `Upcoming posts: ${calendar.posts.slice(0, 3).map(p => `${p.date}: ${p.contentTheme}`).join(', ')}`
      : ''

    const recentPhotoSummary = profile?.photoLibrarySummary ?? ''

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          context: { creatorProfile: profile, recentPhotoSummary, calendarSummary },
        }),
      })

      if (!res.ok || !res.body) throw new Error('Chat failed')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const text = decoder.decode(value)
        const lines = text.split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.delta) appendToLastMessage(data.delta)
            if (data.done) break
          } catch {}
        }
      }
    } catch (err) {
      appendToLastMessage('\n\n*Sorry, something went wrong. Check your API key in Settings.*')
    } finally {
      setIsStreaming(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <PageShell
      title="AI Coach 💬"
      rightAction={
        messages.length > 0 ? (
          <button
            onClick={clearMessages}
            className="text-xs text-sky-blue-200 hover:text-coral-400 transition-colors px-2 py-1"
          >
            Clear
          </button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4 py-4" style={{ minHeight: 'calc(100dvh - 140px)' }}>
        {messages.length === 0 && (
          <div className="space-y-4">
            <GlassCard variant="coastal" className="text-center">
              <div className="text-3xl mb-2">✨</div>
              <h3 className="font-serif text-base font-semibold text-sky-blue-300">
                Your AI Social Media Coach
              </h3>
              <p className="text-sm text-sky-blue-200 mt-1">
                {profile
                  ? `I know your ${profile.archetypeLabel} vibe. Ask me anything about your content!`
                  : 'Ask me anything about Instagram, captions, hashtags, and strategy.'}
              </p>
            </GlassCard>

            <div className="grid grid-cols-1 gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="text-left px-4 py-3 rounded-2xl bg-white/60 text-sky-blue-300 text-sm hover:bg-white/80 transition-colors border border-cream-200 active:scale-[0.98]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="space-y-3 flex-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex',
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'max-w-[85%] px-4 py-3 rounded-3xl text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-brand-gradient text-white rounded-tr-lg shadow-coral'
                    : 'bg-white/70 text-sky-blue-300 rounded-tl-lg shadow-card border border-cream-200'
                )}
              >
                {msg.content || (msg.isStreaming && (
                  <div className="flex gap-1 items-center py-1">
                    <div className="w-2 h-2 rounded-full bg-sky-blue-200 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-sky-blue-200 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-sky-blue-200 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                ))}
                {msg.content && msg.isStreaming && isStreaming && (
                  <span className="inline-block w-0.5 h-4 bg-sky-blue-200 animate-pulse-soft ml-0.5 align-middle" />
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="sticky bottom-0 pt-2">
          <GlassCard variant="default" padding="sm" className="border border-cream-200">
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your AI coach anything..."
                rows={1}
                className="flex-1 resize-none bg-transparent text-sky-blue-300 placeholder-sky-blue-200/50 text-sm focus:outline-none leading-relaxed max-h-28 overflow-y-auto"
                style={{ minHeight: '24px' }}
              />
              <GradientButton
                size="sm"
                onClick={() => handleSend()}
                disabled={!input.trim() || isStreaming}
                className="flex-shrink-0 rounded-xl px-3 py-2"
              >
                →
              </GradientButton>
            </div>
          </GlassCard>
        </div>
      </div>
    </PageShell>
  )
}
