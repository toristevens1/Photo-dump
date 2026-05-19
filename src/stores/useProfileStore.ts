import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CreatorProfile, QuizAnswer, PinterestTrendReport } from '@/types'

interface ProfileState {
  profile: CreatorProfile | null
  quizAnswers: QuizAnswer[]
  onboardingComplete: boolean
  trendReport: PinterestTrendReport | null
  setProfile: (profile: CreatorProfile) => void
  setQuizAnswers: (answers: QuizAnswer[]) => void
  setOnboardingComplete: (val: boolean) => void
  setTrendReport: (report: PinterestTrendReport) => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      quizAnswers: [],
      onboardingComplete: false,
      trendReport: null,
      setProfile: (profile) => set({ profile }),
      setQuizAnswers: (quizAnswers) => set({ quizAnswers }),
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
      setTrendReport: (trendReport) => set({ trendReport }),
    }),
    { name: 'photodump-profile' }
  )
)
