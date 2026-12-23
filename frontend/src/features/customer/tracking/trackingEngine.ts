import type { CustomerToken } from '../store/customerStore'
import { services } from '../tokens/tokenEngine'

export type TrackingSession = {
  tokenId: string
  waitTotal: number
  waitRemaining: number
  serviceTotal: number
  serviceRemaining: number
  initialAhead: number
  counter: number | null
  startedAt: string
  completedAt?: string
}

export function createTrackingSession(
  token: CustomerToken,
  defaultWait: number
): TrackingSession {
  const wait = Math.max(
    0,
    (token.estimatedWait ?? defaultWait) * 60
  )

  const service = Math.max(
    60,
    (token.serviceMinutes ??
      services.find(s => s.name === token.service)?.minutes ??
      6) * 60
  )

  return {
    tokenId: token.id,
    waitTotal: wait,
    waitRemaining: token.status === 'Serving' ? 0 : wait,
    serviceTotal: service,
    serviceRemaining: service,
    initialAhead: token.customersAhead ?? Math.ceil(defaultWait / 2),
    counter: null,
    startedAt: new Date().toISOString()
  }
}

export function formatCountdown(seconds: number) {
  const value = Math.max(0, Math.ceil(seconds))

  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

export function customersAhead(session: TrackingSession) {
  if (session.waitTotal === 0) return 0

  return Math.ceil(
    session.initialAhead *
    session.waitRemaining / session.waitTotal
  )
}

export function trackingProgress(session: TrackingSession) {
  const total = session.waitTotal + session.serviceTotal

  const remaining =
    session.waitRemaining + session.serviceRemaining

  return Math.min(
    100,
    Math.max(0, Math.round((1 - remaining / total) * 100))
  )
}
