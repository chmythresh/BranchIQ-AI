import type { ChatMessage } from './copilotTypes'

const STORAGE_KEY = 'branchiq-copilot-v1'

export function loadChat(): ChatMessage[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []

    const parsed = JSON.parse(stored)

    return Array.isArray(parsed)
      ? parsed.slice(-100)
      : []
  } catch {
    return []
  }
}

export function saveChat(messages: ChatMessage[]) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(messages.slice(-100))
    )
  } catch {
    console.warn('Unable to save demo chat history.')
  }
}
