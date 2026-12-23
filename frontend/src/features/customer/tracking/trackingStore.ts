import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useCustomerStore } from '../store/customerStore'
import { useAdminStore } from '../../admin/store/adminStore'

import {
  createTrackingSession
} from './trackingEngine'

import type { TrackingSession } from './trackingEngine'

type QueueNotification = {
  id: string
  tokenId: string
  message: string
  timestamp: string
}

type TrackingState = {
  sessions: Record<string, TrackingSession>
  notifications: QueueNotification[]
  speed: number
  setSpeed: (speed: number) => void
  initialize: () => void
  tick: () => void
  clearNotifications: () => void
}

export const useTrackingStore = create<TrackingState>()(
  persist(
    (set, get) => ({
      sessions: {},
      notifications: [],
      speed: 60,

      setSpeed: speed => set({
        speed: [1, 10, 30, 60].includes(speed) ? speed : 60
      }),

      initialize: () => {
        const tokens = useCustomerStore.getState().tokens
        const branches = useAdminStore.getState().branches

        const sessions = { ...get().sessions }

        tokens.forEach(token => {
          if (
            !sessions[token.id] &&
            (token.status === 'Waiting' || token.status === 'Serving')
          ) {
            const branch = branches.find(b => b.id === token.branchId)

            sessions[token.id] = createTrackingSession(
              token,
              branch?.wait ?? 10
            )
          }
        })

        set({ sessions })
      },

      tick: () => {
        const customer = useCustomerStore.getState()
        const branches = useAdminStore.getState().branches

        const sessions = { ...get().sessions }
        const notifications = [...get().notifications]
        const speed = get().speed

        const active = customer.tokens
          .filter(t => t.status === 'Waiting' || t.status === 'Serving')
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

        function notify(tokenId: string, message: string) {
          notifications.unshift({
            id: crypto.randomUUID(),
            tokenId,
            message,
            timestamp: new Date().toISOString()
          })
        }

        active.forEach(token => {
          const branch = branches.find(b => b.id === token.branchId)

          if (!branch?.active || branch.counters < 1) return

          const session = {
            ...(sessions[token.id] ??
              createTrackingSession(token, branch.wait))
          }

          sessions[token.id] = session

          if (token.status === 'Serving') {
            session.serviceRemaining = Math.max(
              0,
              session.serviceRemaining - speed
            )

            if (session.serviceRemaining === 0) {
              customer.updateTokenStatus(token.id, 'Completed')

              session.completedAt = new Date().toISOString()
              session.counter = null

              notify(token.id, 'Your banking visit is completed.')
            }
          }
        })

        active.forEach(token => {
          const current = useCustomerStore.getState().tokens
            .find(t => t.id === token.id)

          if (current?.status !== 'Waiting') return

          const branch = branches.find(b => b.id === token.branchId)
          const session = sessions[token.id]

          if (!branch?.active || !session || branch.counters < 1) return

          const previous = session.waitRemaining

          session.waitRemaining = Math.max(
            0,
            session.waitRemaining - speed
          )

          if (previous > 120 && session.waitRemaining <= 120) {
            notify(token.id, 'Your estimated turn is approaching.')
          }

          if (session.waitRemaining === 0) {
            const serving = useCustomerStore.getState().tokens.filter(t =>
              t.branchId === token.branchId &&
              t.status === 'Serving'
            )

            const occupied = serving.map(t =>
              sessions[t.id]?.counter
            )

            const counter = Array.from(
              { length: branch.counters },
              (_, i) => i + 1
            ).find(id => !occupied.includes(id))

            if (counter !== undefined && serving.length < branch.counters) {
              session.counter = counter

              customer.updateTokenStatus(token.id, 'Serving')

              notify(
                token.id,
                `It is your turn! Please proceed to simulated Counter ${counter}.`
              )
            }
          }
        })

        set({
          sessions,
          notifications: notifications.slice(0, 50)
        })
      },

      clearNotifications: () => set({
        notifications: []
      })
    }),
    {
      name: 'branchiq-queue-tracking-v1'
    }
  )
)
