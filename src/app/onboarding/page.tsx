'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { GradientButton } from '@/components/shared/GradientButton'
import { GlassCard } from '@/components/shared/GlassCard'
import { AestheticLoader } from '@/components/shared/AestheticLoader'
import { useProfileStore } from '@/stores/useProfileStore'
import { useGalleryStore } from '@/stores/useGalleryStore'
import { compressImage, generateThumbnail } from '@/lib/image-utils'
import { archetypeEmoji, vibeLabel } from '@/lib/utils'
import { v4 as uuidv4 } from 'uuid'
import { createClient } from '@/lib/supabase'
import type { QuizAnswer, UploadedPhoto } from '@/types'

const QUIZ_QUESTIONS = [
  {
    id: 'vibe',
    question: "How would your friends describe your vibe?",
    type: 'multi' as const,
    options: ['Soft girl', 'Dark academia', 'That girl', 'Baddie', 'Cottage core', 'Y2K'],
  },
  {
    id: 'content',
    question: "What do you post the most?",
    type: 'multi' as const,
    options: ['OOTDs', 'Lifestyle dumps', 'Fitness', 'Food & coffee', 'Travel', 'Art & creative'],
  },
  {
    id: 'timing',
    question: "Which time of day hits different for photos?",
    type: 'single' as const,
    options: ['Golden hour', 'Blue hour', 'Night out', 'Bright midday'],
  },
  {
    id: 'caption',
    question: "Your caption style?",
    type: 'single' as const,
    options: ['Short + punchy', 'Long storytelling', 'Song lyrics', 'Aesthetic symbols only'],
  },
  {
    id: 'inspo',
    question: "Who's your biggest Instagram inspo?",
    type: 'text' as const,
    placeholder: 'e.g. Alix Earle, Emma Chamberlain...',
  },
  {
    id: 'frequency',
    question: "How often do you want to post?",
    type: 'single' as const,
    options: ['Daily', '3–4x a week', '1–2x a week', 'Whenever I feel like it'],
  },
  {
    id: 'goal',
    question: "What's your feed goal?",
    type: 'single' as const,
    options: ['Aesthetic + cohesive', 'Real + authentic', 'Mix of both', 'Still figuring it out'],
  },
]

type Step = 'quiz' | 'upload' | 'loading' | 'result'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('quiz')
  const [quizIndex, setQuizIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [textInput, setTextInput] = useState('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [uploadPreviews, setUploadPreviews] = useState<string[]>([])
  const [error, setError] = useState('')

  const { setProfile, setQuizAnswers, setOnboardingComplete } = useProfileStore()
  const { addPhotos, updateAnalysis, setAnalysisStatus } = useGalleryStore()
  const profile = useProfileStore((s) => s.profile)

  const currentQ = QUIZ_QUESTIONS[quizIndex]

  const handleOptionToggle = (opt: string) => {
    if (currentQ.type === 'single') {
      setSelectedOptions([opt])
    } else {
      setSelectedOptions((prev) =>
        prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]
      )
    }
  }

  const handleNextQuiz = () => {
    const answer = currentQ.type === 'text' ? textInput : selectedOptions.join(', ')
    setAnswers((prev) => ({ ...prev, [currentQ.id]: answer }))
    setSelectedOptions([])
    setTextInput('')

    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((i) => i + 1)
    } else {
      setStep('upload')
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setUploadedFiles((prev) => [...prev, ...files])
    const previews = await Promise.all(files.map(generateThumbnail))
    setUploadPreviews((prev) => [...prev, ...previews])
  }

  const handleBuildProfile = async () => {
    if (uploadedFiles.length < 3) {
      setError('Please upload at least 3 photos so we can analyze your aesthetic')
      return
    }
    setError('')
    setStep('loading')

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.replace('/'); return }

    const quizAnswersList: QuizAnswer[] = QUIZ_QUESTIONS.map((q) => ({
      questionId: q.id,
      question: q.question,
      answer: answers[q.id] ?? '',
    }))

    const uploadedPhotos: UploadedPhoto[] = []
    const photoAnalyses = []

    for (const file of uploadedFiles.slice(0, 10)) {
      const id = uuidv4()
      const thumbnail = await generateThumbnail(file)
      const compressed = await compressImage(file, 1024)

      const storageRes = await supabase.storage
        .from('photos')
        .upload(`${session.user.id}/${id}`, compressed)

      const photo: UploadedPhoto = {
        id,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        thumbnailDataUrl: thumbnail,
        supabaseStoragePath: storageRes.data?.path ?? '',
        uploadedAt: new Date().toISOString(),
        analysis: null,
        analysisStatus: 'analyzing',
      }
      uploadedPhotos.push(photo)

      const fd = new FormData()
      fd.append('file', compressed)
      fd.append('photoId', id)
      const res = await fetch('/api/analyze-photo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: fd,
      })
      if (res.ok) {
        const data = await res.json()
        photo.analysis = data.analysis
        photo.analysisStatus = 'done'
        photoAnalyses.push(data.analysis)
      } else {
        photo.analysisStatus = 'error'
      }
    }

    addPhotos(uploadedPhotos)

    const profileRes = await fetch('/api/build-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        quizAnswers: quizAnswersList,
        photoAnalyses,
        photoCount: uploadedFiles.length,
      }),
    })

    if (profileRes.ok) {
      const { profile } = await profileRes.json()
      setProfile(profile)
      setQuizAnswers(quizAnswersList)
      setOnboardingComplete(true)
      setStep('result')
    } else {
      setError('Failed to build your profile. Check your Anthropic API key in Settings.')
      setStep('upload')
    }
  }

  if (step === 'loading') {
    return (
      <div className="min-h-dvh bg-hero-gradient flex items-center justify-center">
        <AestheticLoader message="Analyzing your vibe and building your profile..." size="lg" />
      </div>
    )
  }

  if (step === 'result' && profile) {
    return (
      <div className="min-h-dvh bg-hero-gradient flex flex-col items-center justify-center px-6 gap-6 animate-fade-in">
        <div className="w-full max-w-sm space-y-4">
          <div className="text-center">
            <div className="text-6xl mb-3">{archetypeEmoji(profile.archetype)}</div>
            <h2 className="font-serif text-3xl font-bold text-sky-blue-300">
              {profile.archetypeLabel}
            </h2>
          </div>

          <GlassCard variant="coastal">
            <p className="text-sky-blue-200 text-sm leading-relaxed">{profile.archetypeDescription}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.contentPillars.map((p) => (
                <span key={p} className="px-3 py-1 text-xs rounded-full bg-white/60 text-sky-blue-300 font-medium">
                  {p}
                </span>
              ))}
            </div>
          </GlassCard>

          <GlassCard variant="tan" padding="sm">
            <p className="text-xs text-tan-400 font-medium uppercase tracking-wide mb-1">Your posting personality</p>
            <p className="text-sky-blue-300 text-sm font-semibold">{profile.postingPersonality}</p>
          </GlassCard>

          <GradientButton size="lg" onClick={() => router.replace('/dashboard')}>
            Let&apos;s build your feed 🌊
          </GradientButton>
        </div>
      </div>
    )
  }

  if (step === 'upload') {
    return (
      <div className="min-h-dvh bg-hero-gradient flex flex-col items-center justify-start px-6 pt-10 gap-6">
        <div className="w-full max-w-sm space-y-4 animate-slide-up">
          <div className="text-center">
            <h2 className="font-serif text-2xl font-bold text-sky-blue-300">Upload your photos</h2>
            <p className="text-sky-blue-200 text-sm mt-1">We&apos;ll analyze your aesthetic (min 3, up to 20)</p>
          </div>

          <label className="block w-full cursor-pointer">
            <div className="border-2 border-dashed border-sky-blue-100 rounded-3xl p-8 text-center hover:border-coral-400 transition-colors bg-white/20">
              <div className="text-4xl mb-2">📷</div>
              <p className="text-sky-blue-200 text-sm">Tap to select photos from your gallery</p>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>
          </label>

          {uploadPreviews.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {uploadPreviews.map((src, i) => (
                <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-cream-100">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2 text-center">{error}</p>
          )}

          <GradientButton
            size="lg"
            onClick={handleBuildProfile}
            disabled={uploadedFiles.length < 3}
          >
            Analyze My Vibe ✨ ({uploadedFiles.length} photos)
          </GradientButton>
        </div>
      </div>
    )
  }

  const progress = ((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100

  return (
    <div className="min-h-dvh bg-hero-gradient flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm space-y-6 animate-slide-up">
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-sky-blue-200">
            <span>{quizIndex + 1} of {QUIZ_QUESTIONS.length}</span>
            <span>Setting up your profile</span>
          </div>
          <div className="h-1.5 bg-cream-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-gradient rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <GlassCard variant="coastal">
          <h2 className="font-serif text-xl font-bold text-sky-blue-300 mb-4">
            {currentQ.question}
          </h2>

          {currentQ.type === 'text' ? (
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={currentQ.placeholder}
              className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-cream-200 text-sky-blue-300 placeholder-sky-blue-200/50 focus:outline-none focus:ring-2 focus:ring-coral-400/40"
            />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {currentQ.options?.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleOptionToggle(opt)}
                  className={`px-3 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 text-left ${
                    selectedOptions.includes(opt)
                      ? 'bg-brand-gradient text-white shadow-coral'
                      : 'bg-white/60 text-sky-blue-300 hover:bg-white/80'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </GlassCard>

        <GradientButton
          size="lg"
          onClick={handleNextQuiz}
          disabled={
            currentQ.type === 'text'
              ? textInput.trim().length === 0
              : selectedOptions.length === 0
          }
        >
          {quizIndex < QUIZ_QUESTIONS.length - 1 ? 'Next →' : 'Upload Photos →'}
        </GradientButton>
      </div>
    </div>
  )
}
