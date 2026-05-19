'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { GradientButton } from '@/components/shared/GradientButton'
import { createClient } from '@/lib/supabase'

interface SettingInputProps {
  label: string
  hint: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}

function SettingInput({ label, hint, value, onChange, placeholder, type = 'text' }: SettingInputProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-sky-blue-300">{label}</label>
      <p className="text-xs text-sky-blue-200">{hint}</p>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-cream-200 text-sky-blue-300 placeholder-sky-blue-200/40 focus:outline-none focus:ring-2 focus:ring-coral-400/40 text-sm font-mono"
      />
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const [anthropicKey, setAnthropicKey] = useState('')
  const [pinterestKey, setPinterestKey] = useState('')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/'); return }
      setEmail(user.email ?? '')
      setAnthropicKey(user.user_metadata?.anthropic_api_key ?? '')
      setPinterestKey(user.user_metadata?.pinterest_api_key ?? '')
    }
    load()
  }, [router])

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    await supabase.auth.updateUser({
      data: {
        anthropic_api_key: anthropicKey.trim(),
        pinterest_api_key: pinterestKey.trim(),
      },
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/')
  }

  return (
    <PageShell title="Settings" showBack>
      <div className="space-y-6 py-4">
        {/* Account */}
        <div>
          <h2 className="font-serif text-sm font-semibold text-sky-blue-200 uppercase tracking-wide mb-3">
            Account
          </h2>
          <GlassCard variant="tan">
            <p className="text-xs text-sky-blue-200">Signed in as</p>
            <p className="text-sm font-semibold text-sky-blue-300 mt-0.5">{email}</p>
          </GlassCard>
        </div>

        {/* AI Keys */}
        <div>
          <h2 className="font-serif text-sm font-semibold text-sky-blue-200 uppercase tracking-wide mb-3">
            AI Configuration
          </h2>
          <GlassCard variant="coastal" className="space-y-4">
            <SettingInput
              label="Anthropic API Key"
              hint="Required for all AI features. Get yours at console.anthropic.com. Stored securely in your account."
              value={anthropicKey}
              onChange={setAnthropicKey}
              placeholder="sk-ant-..."
              type="password"
            />
            <SettingInput
              label="Pinterest API Key (Optional)"
              hint="Enables live Pinterest trend analysis. Get yours at developers.pinterest.com. Without this, we use AI-trained trend knowledge."
              value={pinterestKey}
              onChange={setPinterestKey}
              placeholder="Your Pinterest access token..."
              type="password"
            />

            <GradientButton size="lg" onClick={handleSave} loading={saving}>
              {saved ? '✓ Saved!' : 'Save API Keys'}
            </GradientButton>

            {!anthropicKey && (
              <div className="bg-amber-50 rounded-2xl p-3">
                <p className="text-xs text-amber-700">
                  ⚠️ Add your Anthropic API key to enable photo analysis, carousel curation, chat, and all AI features.
                </p>
              </div>
            )}
          </GlassCard>
        </div>

        {/* Pinterest Trends */}
        <div>
          <h2 className="font-serif text-sm font-semibold text-sky-blue-200 uppercase tracking-wide mb-3">
            Pinterest Trend Analysis
          </h2>
          <GlassCard variant="default">
            <p className="text-sm text-sky-blue-200 leading-relaxed">
              When you add a Pinterest API key, the app fetches currently trending "it girl" pins and Claude visually analyzes them — identifying trending colors, compositions, lighting, and micro-aesthetics. This data powers more relevant carousel curation and calendar ideas.
            </p>
            <div className="mt-3 space-y-1.5 text-xs text-sky-blue-200">
              <p>✨ Without key: AI uses built-in Pinterest aesthetic knowledge</p>
              <p>🌊 With key: Real-time trend analysis from live Pinterest data</p>
            </div>
          </GlassCard>
        </div>

        {/* Danger zone */}
        <div>
          <h2 className="font-serif text-sm font-semibold text-sky-blue-200 uppercase tracking-wide mb-3">
            Account Actions
          </h2>
          <GradientButton
            variant="outline"
            size="lg"
            onClick={handleSignOut}
            loading={signingOut}
            className="w-full border-sky-blue-200 text-sky-blue-200 hover:bg-sky-blue-100 hover:border-sky-blue-300"
          >
            Sign Out
          </GradientButton>
        </div>
      </div>
    </PageShell>
  )
}
