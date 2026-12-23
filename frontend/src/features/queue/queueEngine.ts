export const services = [
  { name: 'Cash Deposit', minutes: 5 },
  { name: 'Cash Withdrawal', minutes: 4 },
  { name: 'Account Opening', minutes: 15 },
  { name: 'Loan Services', minutes: 20 },
  { name: 'KYC Update', minutes: 10 },
  { name: 'General Enquiry', minutes: 6 }
]

export type Token = {
  id: string
  service: string
  minutes: number
  status: 'Waiting' | 'Serving' | 'Completed'
  counter: number | null
  remaining: number
}

export type Counter = {
  id: number
  active: boolean
}

export type QueueState = {
  tokens: Token[]
  counters: Counter[]
  nextId: number
}

export function createInitialState(): QueueState {
  return {
    tokens: Array.from({ length: 12 }, (_, i) => {
      const service = services[i % services.length]

      return {
        id: `BI-${String(i + 1).padStart(3, '0')}`,
        service: service.name,
        minutes: service.minutes,
        remaining: service.minutes,
        status: 'Waiting',
        counter: null
      }
    }),
    counters: Array.from({ length: 6 }, (_, i) => ({
      id: i + 1,
      active: i < 4
    })),
    nextId: 13
  }
}

export function addToken(
  state: QueueState,
  serviceName: string
): QueueState {
  const service = services.find(s => s.name === serviceName)
    ?? services[0]

  const token: Token = {
    id: `BI-${String(state.nextId).padStart(3, '0')}`,
    service: service.name,
    minutes: service.minutes,
    remaining: service.minutes,
    status: 'Waiting',
    counter: null
  }

  return {
    ...state,
    tokens: [...state.tokens, token],
    nextId: state.nextId + 1
  }
}

export function simulateMinute(state: QueueState): QueueState {
  const tokens: Token[] = state.tokens.map(t => {
    if (t.status !== 'Serving') return { ...t }

    const remaining = Math.max(0, t.remaining - 1)

    return {
      ...t,
      remaining,
      status: remaining === 0 ? 'Completed' : 'Serving',
      counter: remaining === 0 ? null : t.counter
    }
  })

  state.counters.filter(c => c.active).forEach(counter => {
    const busy = tokens.some(t =>
      t.status === 'Serving' && t.counter === counter.id
    )

    if (!busy) {
      const next = tokens.find(t => t.status === 'Waiting')

      if (next) {
        next.status = 'Serving'
        next.counter = counter.id
      }
    }
  })

  return { ...state, tokens }
}

export function getQueueMetrics(state: QueueState) {
  const waiting = state.tokens.filter(t => t.status === 'Waiting')
  const serving = state.tokens.filter(t => t.status === 'Serving')
  const completed = state.tokens.filter(t => t.status === 'Completed')
  const active = state.counters.filter(c => c.active).length

  const workload = waiting.reduce((sum, t) => sum + t.minutes, 0)
    + serving.reduce((sum, t) => sum + t.remaining, 0)

  const estimatedWait = active > 0
    ? Math.round(workload / active)
    : null

  return {
    waiting: waiting.length,
    serving: serving.length,
    completed: completed.length,
    active,
    estimatedWait,
    utilization: active > 0
      ? Math.round(serving.length / active * 100)
      : 0
  }
}
