'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { GradientButton } from '@/components/shared/GradientButton'
import { AestheticLoader } from '@/components/shared/AestheticLoader'
import { EmptyState } from '@/components/shared/EmptyState'
import { CopyButton } from '@/components/shared/CopyButton'
import { useGalleryStore } from '@/stores/useGalleryStore'
import { useProfileStore } from '@/stores/useProfileStore'
import { createClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import type { CarouselResult } from '@/types'
import { useRouter } from 'next/navigation'

const VIBE_CHIPS = [
  'Edgy summer modeling',
  'Cute bday dump',
  'Aesthetic night out',
  'Soft girl spring',
  'Golden hour vibes',
  'Cozy winter fits',
  'Clean girl routine',
  'Travel dump',
]

export default function CuratorPage() {
  const router = useRouter()
  const [vibePrompt, setVibePrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [carousel, setCarousel] = useState<CarouselResult | null>(null)
  const [error, setError] = useState('')

  const { getAnalyzedPhotos, getPhotoById } = useGalleryStore()
  const { profile, trendReport } = useProfileStore()
  const analyzedPhotos = getAnalyzedPhotos()

  const handleCurate = async () => {
    if (!vibePrompt.trim() || analyzedPhotos.length < 2) return
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    try {
      const photoAnalyses = analyzedPhotos.map(p => ({
        photoId: p.id,
        analysis: p.analysis!,
      }))

      const res = await fetch('/api/curate-carousel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          vibePrompt,
          photoAnalyses,
          creatorProfile: profile,
          trendReport,
          maxSlides: Math.min(10, analyzedPhotos.length),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Curation failed')
      }

      const data = await res.json()
      setCarousel(data.carousel)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (analyzedPhotos.length < 2) {
    return (
      <PageShell title="Curate a Post">
        <EmptyState
          emoji="✨"
          title="Need more analyzed photos"
          description="Upload and analyze at least 2 photos in your gallery before curating a carousel."
          actionLabel="Go to Gallery"
          onAction={() => router.push('/gallery')}
        />
      </PageShell>
    )
  }

  return (
    <PageShell title="Curate a Post">
      <div className="space-y-4 py-4">
        {/* Vibe input */}
        <GlassCard variant="coastal">
          <h2 className="font-serif text-base font-semibold text-sky-blue-300 mb-3">
            Describe the vibe ✨
          </h2>
          <input
            type="text"
            value={vibePrompt}
            onChange={(e) => setVibePrompt(e.target.value)}
            placeholder="e.g. edgy summer modeling session..."
            className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-cream-200 text-sky-blue-300 placeholder-sky-blue-200/50 focus:outline-none focus:ring-2 focus:ring-coral-400/40 text-sm"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {VIBE_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => setVibePrompt(chip)}
                className={cn(
                  'px-3 py-1.5 rounded-2xl text-xs font-medium transition-all',
                  vibePrompt === chip
                    ? 'bg-brand-gradient text-white shadow-coral'
                    : 'bg-white/60 text-sky-blue-300 hover:bg-white/80'
                )}
              >
                {chip}
              </button>
            ))}
          </div>
        </GlassCard>

        <GradientButton
          size="lg"
          onClick={handleCurate}
          disabled={!vibePrompt.trim() || loading}
          loading={loading}
        >
          Curate My Carousel ✨
        </GradientButton>

        {loading && (
          <GlassCard variant="coastal" className="text-center py-8">
            <AestheticLoader message="Selecting your best photos..." />
          </GlassCard>
        )}

        {error && (
          <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
        )}

        {carousel && !loading && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <h3 className="font-serif text-lg font-semibold text-sky-blue-300 mb-2">
                Your Carousel — {carousel.slides.length} photos
              </h3>
              <p className="text-xs text-tan-400 italic">{carousel.influencerStyle}</p>
            </div>

            {/* Horizontal carousel preview */}
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {carousel.slides.map((slide, i) => {
                const photo = getPhotoById(slide.photoId)
                if (!photo) return null
                return (
                  <div key={slide.photoId} className="flex-shrink-0 w-36">
                    <div className="relative rounded-2xl overflow-hidden">
                      <img
                        src={photo.thumbnailDataUrl}
                        alt=""
                        className="w-full aspect-square object-cover"
                      />
                      <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-brand-gradient flex items-center justify-center text-white text-xs font-bold shadow-coral">
                        {slide.rank}
                      </div>
                      <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-full bg-black/50 text-white text-xs">
                        {slide.vibeMatch}%
                      </div>
                    </div>
                    <p className="text-xs text-sky-blue-200 mt-1.5 leading-tight line-clamp-2">
                      {slide.reasoning}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Caption */}
            <GlassCard variant="tan">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="text-sm font-semibold text-sky-blue-300">Caption</h4>
                <CopyButton text={carousel.caption} />
              </div>
              <p className="text-sm text-sky-blue-300 leading-relaxed">{carousel.caption}</p>
            </GlassCard>

            {/* Hashtags */}
            <GlassCard variant="coastal">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-sky-blue-300">Hashtags</h4>
                <CopyButton text={carousel.hashtags.join(' ')} label="Copy all" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {carousel.hashtags.map((h) => (
                  <span key={h} className="px-2 py-0.5 rounded-full text-xs bg-white/60 text-sky-blue-300">
                    {h}
                  </span>
                ))}
              </div>
            </GlassCard>

            <GradientButton
              variant="outline"
              size="md"
              onClick={handleCurate}
              className="w-full"
            >
              Re-curate ↺
            </GradientButton>
          </div>
        )}
      </div>
    </PageShell>
  )
}
