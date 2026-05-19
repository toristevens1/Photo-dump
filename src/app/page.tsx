'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { GradientButton } from '@/components/shared/GradientButton'

export default function SplashPage() {
  const router = useRouter()

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const onboardingComplete = session.user.user_metadata?.onboarding_complete
        router.replace(onboardingComplete ? '/dashboard' : '/onboarding')
      }
    }
    checkSession()
  }, [router])

  return (
    <div className="min-h-dvh bg-hero-gradient flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-8 text-center max-w-sm w-full animate-fade-in">
        <div className="space-y-2">
          <div className="w-20 h-20 rounded-3xl bg-brand-gradient flex items-center justify-center shadow-coral mx-auto">
            <span className="text-4xl">📸</span>
          </div>
          <h1 className="font-serif text-4xl font-bold text-sky-blue-300 mt-4">
            Photo Dump
          </h1>
          <p className="text-sky-blue-200 text-base leading-relaxed">
            Your AI-powered Instagram content studio. Curate aesthetic posts, make reels, and build your content calendar.
          </p>
        </div>

        <div className="w-full space-y-3">
          <GradientButton size="lg" onClick={() => router.push('/auth?mode=signup')}>
            Get Started ✨
          </GradientButton>
          <GradientButton variant="ghost" size="lg" onClick={() => router.push('/auth?mode=signin')}>
            Sign In
          </GradientButton>
        </div>

        <p className="text-xs text-sky-blue-200/70">
          Powered by Claude AI · Built for it girls 🌊
        </p>
      </div>
    </div>
  )
}
