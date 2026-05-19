import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ChatMessage } from '@/types'

interface ChatState {
  messages: ChatMessage[]
  isStreaming: boolean
  addMessage: (msg: ChatMessage) => void
  appendToLastMessage: (delta: string) => void
  setIsStreaming: (val: boolean) => void
  clearMessages: () => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      isStreaming: false,
      addMessage: (msg) =>
        set((state) => ({
          messages: [...state.messages.slice(-49), msg],
        })),
      appendToLastMessage: (delta) =>
        set((state) => {
          const msgs = [...state.messages]
          if (msgs.length === 0) return state
          const last = msgs[msgs.length - 1]
          msgs[msgs.length - 1] = { ...last, content: last.content + delta }
          return { messages: msgs }
        }),
      setIsStreaming: (isStreaming) => set({ isStreaming }),
      clearMessages: () => set({ messages: [] }),
    }),
    {
      name: 'photodump-chat',
      partialize: (state) => ({ messages: state.messages }),
    }
  )
)
