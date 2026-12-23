import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AssistantAction } from './assistantEngine'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
  timestamp: string
  actions?: AssistantAction[]
}

type AssistantState = {
  messages: ChatMessage[]
  addMessage: (message: ChatMessage) => void
  clearChat: () => void
}

export const useAssistantStore = create<AssistantState>()(
  persist(
    set => ({
      messages: [],

      addMessage: message => set(state => ({
        messages: [...state.messages, message].slice(-100)
      })),

      clearChat: () => set({ messages: [] })
    }),
    {
      name: 'branchiq-customer-assistant-v1'
    }
  )
)
