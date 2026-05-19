'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { useProfileStore } from '@/stores/useProfileStore'
import { useGalleryStore } from '@/stores/useGalleryStore'
import { archetypeEmoji, vibeLabel } from '@/lib/utils'
import { createClient } from '@/lib/supabase'

const features = [
  {
    href: '/gallery',
    emoji: '🖼️',
    title: 'Photo Library',
    desc: 'Upload & AI-analyze your photos',
    gradient: 'from-sky-blue-100 to-sky-blue-200',
  },
  {
    href: '/curator',
    emoji: '✨',
    title: 'Curate a Post',
    desc: 'Build an aesthetic carousel',
    gradient: 'from-blush-100 to-blush-300',
  },
  {
    href: '/reels',
    emoji: '🎬',
    title: 'Make Reels',
    desc: 'Turn video into 3 reel styles',
    gradient: 'from-cream-100 to-tan-400',
  },
  {
    href: '/calendar',
    emoji: '📅',
    title: 'Content Calendar',
    desc: 'AI builds your posting plan',
    gradient: 'from-sky-blue-100 to-blush-100',
  },
  {
    href: '/chat',
    emoji: '💬',
    title: 'AI Coach',
    desc: 'Your social media bestie',
    gradient: 'from-blush-100 to-sky-blue-100',
  },
  {
    href: '/settings',
    emoji: '⚙️',
    title: 'Settings',
    desc: 'API keys & account',
    gradient: 'from-cream-100 to-cream-200',
  },
]

export default function DashboardPage() {
  const router = useRouter()
  const { profile } = useProfileStore()
  const { photos } = useGalleryStore()
  const analyzed = photos.filter(p => p.analysisStatus === 'done').length

  useEffect(() => {
    const check = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) router.replace('/')
    }
    check()
  }, [router])

  return (
    <PageShell
      title={profile ? `${archetypeEmoji(profile.archetype)} ${profile.archetypeLabel}` : 'Photo Dump'}
      rightAction={
        <Link href="/settings">
          <div className="w-9 h-9 flex items-center justify-center rounded-2xl bg-cream-100 text-sky-blue-200 hover:bg-cream-200 transition-colors">
            ⚙️
          </div>
        </Link>
      }
    >
      <div className="space-y-4 py-4">
        {profile && (
          <GlassCard variant="coastal" className="animate-fade-in">
            <p className="text-sm text-sky-blue-200 leading-relaxed">
              {profile.archetypeDescription}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {profile.dominantAesthetics.map((a) => (
                <span
                  key={a}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-white/60 text-sky-blue-300"
                >
                  {vibeLabel(a)}
                </span>
              ))}
            </div>
          </GlassCard>
        )}

        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            <GlassCard variant="tan" padding="sm" className="text-center">
              <p className="font-serif text-2xl font-bold text-sky-blue-300">{photos.length}</p>
              <p className="text-xs text-sky-blue-200">Photos</p>
            </GlassCard>
            <GlassCard variant="tan" padding="sm" className="text-center">
              <p className="font-serif text-2xl font-bold text-sky-blue-300">{analyzed}</p>
              <p className="text-xs text-sky-blue-200">Analyzed</p>
            </GlassCard>
            <GlassCard variant="tan" padding="sm" className="text-center">
              <p className="font-serif text-2xl font-bold text-coral-400">
                {analyzed > 0
                  ? Math.round(photos.filter(p => p.analysis).reduce((s, p) => s + (p.analysis?.instagramScore ?? 0), 0) / analyzed)
                  : '—'}
              </p>
              <p className="text-xs text-sky-blue-200">Avg Score</p>
            </GlassCard>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {features.map((f) => (
            <Link key={f.href} href={f.href}>
              <GlassCard
                padding="md"
                className="hover:shadow-glass transition-all duration-200 active:scale-95 h-full"
              >
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-3 text-xl shadow-card`}>
                  {f.emoji}
                </div>
                <h3 className="font-semibold text-sky-blue-300 text-sm leading-tight">{f.title}</h3>
                <p className="text-xs text-sky-blue-200 mt-0.5 leading-tight">{f.desc}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
