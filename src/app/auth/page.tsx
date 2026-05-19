'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { GradientButton } from '@/components/shared/GradientButton'
import { GlassCard } from '@/components/shared/GlassCard'

function AuthForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode') ?? 'signin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSignUp, setIsSignUp] = useState(mode === 'signup')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        router.replace('/onboarding')
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        const onboardingComplete = data.user?.user_metadata?.onboarding_complete
        router.replace(onboardingComplete ? '/dashboard' : '/onboarding')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-hero-gradient flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm space-y-6 animate-slide-up">
        <div className="text-center space-y-1">
          <h1 className="font-serif text-3xl font-bold text-sky-blue-300">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-sky-blue-200 text-sm">
            {isSignUp ? 'Join the community of it girls ✨' : 'Sign in to your creative studio'}
          </p>
        </div>

        <GlassCard variant="tan">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-sky-blue-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-cream-200 text-sky-blue-300 placeholder-sky-blue-200/50 focus:outline-none focus:ring-2 focus:ring-coral-400/40 focus:border-coral-400"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-sky-blue-300">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-cream-200 text-sky-blue-300 placeholder-sky-blue-200/50 focus:outline-none focus:ring-2 focus:ring-coral-400/40 focus:border-coral-400"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
            )}

            <GradientButton type="submit" size="lg" loading={loading}>
              {isSignUp ? 'Create Account' : 'Sign In'}
            </GradientButton>
          </form>
        </GlassCard>

        <p className="text-center text-sm text-sky-blue-200">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-coral-400 font-semibold hover:underline"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  )
}
