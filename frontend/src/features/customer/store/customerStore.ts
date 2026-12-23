import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CustomerToken = {
  id: string
  branchId: string
  service: string
  createdAt: string
  status: 'Waiting' | 'Serving' | 'Completed' | 'Cancelled'
  estimatedWait?: number
  serviceMinutes?: number
  customersAhead?: number
}

export type CustomerAppointment = {
  id: string
  branchId: string
  service: string
  date: string
  time: string
  status: 'Booked' | 'Completed' | 'Cancelled'
}

type CustomerState = {
  tokens: CustomerToken[]
  appointments: CustomerAppointment[]
  preferredBranch: string
  setPreferredBranch: (id: string) => void
  addToken: (token: CustomerToken) => boolean
  cancelToken: (id: string) => void
  updateTokenStatus: (
    id: string,
    status: CustomerToken['status']
  ) => void
  addAppointment: (appointment: CustomerAppointment) => boolean
  cancelAppointment: (id: string) => void
  rescheduleAppointment: (appointment: CustomerAppointment) => boolean
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      tokens: [],
      appointments: [],
      preferredBranch: 'VJA-001',

      setPreferredBranch: id => set({
        preferredBranch: id
      }),

      addToken: token => {
        const duplicate = get().tokens.some(t =>
          t.id === token.id ||
          (
            t.branchId === token.branchId &&
            t.service === token.service &&
            (t.status === 'Waiting' || t.status === 'Serving')
          )
        )

        if (duplicate) return false

        set(state => ({
          tokens: [token, ...state.tokens]
        }))

        return true
      },

      cancelToken: id => set(state => ({
        tokens: state.tokens.map(t =>
          t.id === id && t.status === 'Waiting'
            ? { ...t, status: 'Cancelled' }
            : t
        )
      })),

      updateTokenStatus: (id, status) => set(state => ({
        tokens: state.tokens.map(t => {
          if (t.id !== id) return t

          const allowed =
            (t.status === 'Waiting' &&
              (status === 'Serving' || status === 'Cancelled')) ||
            (t.status === 'Serving' && status === 'Completed')

          return allowed ? { ...t, status } : t
        })
      })),

      addAppointment: appointment => {
        const duplicate = get().appointments.some(a =>
          a.id === appointment.id ||
          (
            a.status === 'Booked' &&
            a.date === appointment.date &&
            a.time === appointment.time
          )
        )

        if (duplicate) return false

        set(state => ({
          appointments: [appointment, ...state.appointments]
        }))

        return true
      },

      cancelAppointment: id => set(state => ({
        appointments: state.appointments.map(a =>
          a.id === id && a.status === 'Booked'
            ? { ...a, status: 'Cancelled' }
            : a
        )
      })),

      rescheduleAppointment: appointment => {
        const existing = get().appointments.find(a =>
          a.id === appointment.id && a.status === 'Booked'
        )

        if (!existing) return false

        const duplicate = get().appointments.some(a =>
          a.id !== appointment.id &&
          a.status === 'Booked' &&
          a.date === appointment.date &&
          a.time === appointment.time
        )

        if (duplicate) return false

        set(state => ({
          appointments: state.appointments.map(a =>
            a.id === appointment.id ? appointment : a
          )
        }))

        return true
      }
    }),
    {
      name: 'branchiq-customer-demo-v1'
    }
  )
)

