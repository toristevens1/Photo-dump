import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ContentCalendar } from '@/types'

interface CalendarState {
  calendar: ContentCalendar | null
  isGenerating: boolean
  setCalendar: (calendar: ContentCalendar) => void
  setIsGenerating: (val: boolean) => void
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      calendar: null,
      isGenerating: false,
      setCalendar: (calendar) => set({ calendar }),
      setIsGenerating: (isGenerating) => set({ isGenerating }),
    }),
    { name: 'photodump-calendar' }
  )
)
