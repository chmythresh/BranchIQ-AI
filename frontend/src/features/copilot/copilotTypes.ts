export type CopilotMetric = {
  label: string
  value: string
}

export type CopilotResponse = {
  title: string
  answer: string
  metrics: CopilotMetric[]
  recommendations: string[]
  source: string
}

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
  time: string
  response?: CopilotResponse
}
