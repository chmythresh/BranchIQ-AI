import {
  createInitialState,
  addToken,
  simulateMinute,
  getQueueMetrics,
  services
} from '../queue/queueEngine'

import type { QueueState } from '../queue/queueEngine'

export type Scenario = 'Normal' | 'Peak Hours' | 'High Demand'

export const scenarios = {
  Normal: 0.35,
  'Peak Hours': 0.85,
  'High Demand': 1.5
}

export type SimulationState = {
  queue: QueueState
  minute: number
}

export function createSimulation(): SimulationState {
  return {
    queue: createInitialState(),
    minute: 0
  }
}

export function advanceSimulation(
  state: SimulationState,
  scenario: Scenario
): SimulationState {
  let queue = state.queue

  const rate = scenarios[scenario]

  const arrivals = Math.floor(rate)
    + (Math.random() < rate % 1 ? 1 : 0)

  for (let i = 0; i < arrivals; i++) {
    const service = services[
      Math.floor(Math.random() * services.length)
    ]

    queue = addToken(queue, service.name)
  }

  return {
    queue: simulateMinute(queue),
    minute: state.minute + 1
  }
}

export function toggleCounter(
  state: SimulationState,
  id: number
): SimulationState {
  const counter = state.queue.counters.find(c => c.id === id)

  if (!counter) return state

  const busy = state.queue.tokens.some(
    t => t.counter === id && t.status === 'Serving'
  )

  if (counter.active && busy) return state

  return {
    ...state,
    queue: {
      ...state.queue,
      counters: state.queue.counters.map(c =>
        c.id === id ? { ...c, active: !c.active } : c
      )
    }
  }
}

export function getSimulationMetrics(state: SimulationState) {
  const metrics = getQueueMetrics(state.queue)

  return {
    ...metrics,
    inside: metrics.waiting + metrics.serving,
    congestion: metrics.waiting >= 20
      ? 'Critical'
      : metrics.waiting >= 10
      ? 'Moderate'
      : 'Low'
  }
}
