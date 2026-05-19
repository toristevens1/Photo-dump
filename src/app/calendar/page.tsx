'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { GradientButton } from '@/components/shared/GradientButton'
import { AestheticLoader } from '@/components/shared/AestheticLoader'
import { EmptyState } from '@/components/shared/EmptyState'
import { CopyButton } from '@/components/shared/CopyButton'
import { useCalendarStore } from '@/stores/useCalendarStore'
import { useProfileStore } from '@/stores/useProfileStore'
import { useGalleryStore } from '@/stores/useGalleryStore'
import { createClient } from '@/lib/supabase'
import { formatDate, cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import type { CalendarPost } from '@/types'

const POST_TYPE_EMOJI: Record<string, string> = {
  carousel: '🎠',
  single_photo: '📸',
  reel: '🎬',
  story: '⭕',
  collab: '🤝',
}

const POST_TYPE_COLOR: Record<string, string> = {
  carousel: 'bg-blush-100 text-pink-600',
  single_photo: 'bg-sky-blue-100 text-sky-blue-300',
  reel: 'bg-purple-100 text-purple-600',
  story: 'bg-amber-100 text-amber-700',
  collab: 'bg-green-100 text-green-700',
}

export default function CalendarPage() {
  const router = useRouter()
  const [duration, setDuration] = useState<'week' | 'month'>('week')
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { calendar, setCalendar, isGenerating, setIsGenerating } = useCalendarStore()
  const { profile, trendReport } = useProfileStore()
  const { getAnalyzedPhotos } = useGalleryStore()

  const handleGenerate = async () => {
    if (!profile) return
    setLoading(true)
    setIsGenerating(true)
    setError('')

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    const analyzed = getAnalyzedPhotos()
    const allVibes = analyzed.flatMap(p => p.analysis?.aestheticVibe ?? [])
    const uniqueVibes = allVibes.filter((v, i) => allVibes.indexOf(v) === i).slice(0, 3)
    const allEvents = analyzed.map(p => p.analysis?.eventType ?? '').filter(Boolean)
    const uniqueEvents = allEvents.filter((v, i) => allEvents.indexOf(v) === i).slice(0, 3)
    const photoLibrarySummary = analyzed.length > 0
      ? `${analyzed.length} analyzed photos. Top aesthetics: ${uniqueVibes.join(', ')}. Common events: ${uniqueEvents.join(', ')}.`
      : 'No photos analyzed yet.'

    try {
      const startDate = new Date().toISOString().split('T')[0]
      const res = await fetch('/api/generate-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          duration,
          startDate,
          creatorProfile: profile,
          photoLibrarySummary,
          trendReport,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Calendar generation failed')
      }

      const data = await res.json()
      setCalendar(data.calendar)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
      setIsGenerating(false)
    }
  }

  if (!profile) {
    return (
      <PageShell title="Content Calendar">
        <EmptyState
          emoji="📅"
          title="Complete your profile first"
          description="We need your creator profile to build a personalized content calendar for you."
          actionLabel="Go to Onboarding"
          onAction={() => router.push('/onboarding')}
        />
      </PageShell>
    )
  }

  return (
    <PageShell title="Content Calendar">
      <div className="space-y-4 py-4">
        {/* Generator form */}
        <GlassCard variant="coastal">
          <h2 className="font-serif text-base font-semibold text-sky-blue-300 mb-3">
            Generate your plan
          </h2>
          <div className="flex gap-2 mb-4">
            {(['week', 'month'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={cn(
                  'flex-1 py-2.5 rounded-2xl text-sm font-medium transition-all',
                  duration === d
                    ? 'bg-brand-gradient text-white shadow-coral'
                    : 'bg-white/60 text-sky-blue-300 hover:bg-white/80'
                )}
              >
                {d === 'week' ? '1 Week' : '1 Month'}
              </button>
            ))}
          </div>
          <GradientButton size="lg" onClick={handleGenerate} loading={loading}>
            Generate {duration === 'week' ? 'Weekly' : 'Monthly'} Plan ✨
          </GradientButton>
        </GlassCard>

        {loading && (
          <GlassCard variant="tan" className="text-center py-8">
            <AestheticLoader message="Building your personalized content calendar..." />
          </GlassCard>
        )}

        {error && (
          <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
        )}

        {calendar && !loading && (
          <div className="space-y-4 animate-fade-in">
            {/* Weekly themes */}
            {calendar.weeklyThemes.length > 0 && (
              <div>
                <h3 className="font-serif text-sm font-semibold text-sky-blue-300 mb-2">
                  Weekly Themes
                </h3>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {calendar.weeklyThemes.map((theme, i) => (
                    <div
                      key={i}
                      className="flex-shrink-0 px-4 py-2 rounded-2xl bg-coastal-gradient text-white text-xs font-medium shadow-glass"
                    >
                      Week {i + 1}: {theme}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Posts list */}
            <h3 className="font-serif text-base font-semibold text-sky-blue-300">
              Your {calendar.posts.length} Planned Posts
            </h3>
            <div className="space-y-3">
              {calendar.posts.map((post, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedPost(post)}
                  className="w-full text-left"
                >
                  <GlassCard variant="tan" padding="sm" className="hover:shadow-glass transition-all active:scale-[0.98]">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-cream-100 flex items-center justify-center text-xl flex-shrink-0">
                        {POST_TYPE_EMOJI[post.postType]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <p className="text-xs text-sky-blue-200">{formatDate(post.date)}</p>
                          <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', POST_TYPE_COLOR[post.postType])}>
                            {post.postType.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-sky-blue-300 leading-tight">{post.contentTheme}</p>
                        <p className="text-xs text-sky-blue-200 mt-0.5 truncate">{post.captionStarter}</p>
                      </div>
                    </div>
                  </GlassCard>
                </button>
              ))}
            </div>

            <GradientButton variant="outline" size="md" onClick={handleGenerate} className="w-full">
              Regenerate ↺
            </GradientButton>
          </div>
        )}

        {!calendar && !loading && (
          <EmptyState
            emoji="📅"
            title="No calendar yet"
            description="Generate your personalized posting plan based on your creator profile and trending content."
          />
        )}
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end" onClick={() => setSelectedPost(null)}>
          <div
            className="w-full max-h-[80dvh] overflow-y-auto bg-cream-50 rounded-t-3xl p-5 space-y-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-cream-200 mx-auto" />
            <div className="flex items-center gap-3">
              <span className="text-3xl">{POST_TYPE_EMOJI[selectedPost.postType]}</span>
              <div>
                <h3 className="font-serif text-lg font-bold text-sky-blue-300">{selectedPost.contentTheme}</h3>
                <p className="text-xs text-sky-blue-200">{formatDate(selectedPost.date)} · {selectedPost.suggestedTime}</p>
              </div>
            </div>

            <GlassCard variant="coastal" padding="sm">
              <p className="text-xs font-semibold text-sky-blue-300 mb-1">Caption Starter</p>
              <p className="text-sm text-sky-blue-300 italic">"{selectedPost.captionStarter}"</p>
              <CopyButton text={selectedPost.captionStarter} className="mt-2" />
            </GlassCard>

            <GlassCard variant="tan" padding="sm">
              <p className="text-xs font-semibold text-sky-blue-300 mb-1">📸 Photo Ideas</p>
              <p className="text-sm text-sky-blue-200">{selectedPost.photoIdeas}</p>
            </GlassCard>

            {selectedPost.notes && (
              <GlassCard variant="default" padding="sm">
                <p className="text-xs font-semibold text-sky-blue-300 mb-1">💡 Tips</p>
                <p className="text-sm text-sky-blue-200">{selectedPost.notes}</p>
              </GlassCard>
            )}

            <div className="flex flex-wrap gap-1.5">
              {selectedPost.hashtags.map((h) => (
                <span key={h} className="px-2 py-0.5 rounded-full text-xs bg-sky-blue-100/60 text-sky-blue-300">{h}</span>
              ))}
            </div>
            <CopyButton text={selectedPost.hashtags.join(' ')} label="Copy hashtags" />

            <GradientButton variant="ghost" size="md" onClick={() => setSelectedPost(null)} className="w-full">
              Close
            </GradientButton>
          </div>
        </div>
      )}
    </PageShell>
  )
}
