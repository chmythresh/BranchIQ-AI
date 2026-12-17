import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CustomerToken = {
  id: string
  branchId: string
  service: string
  createdAt: string
  status: 'Waiting' | 'Serving' | 'Completed' | 'Cancelled'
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
  addToken: (token: CustomerToken) => void
  addAppointment: (appointment: CustomerAppointment) => void
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    set => ({
      tokens: [],
      appointments: [],
      preferredBranch: 'VJA-001',

      setPreferredBranch: id => set({
        preferredBranch: id
      }),

      addToken: token => set(state => ({
        tokens: [token, ...state.tokens]
      })),

      addAppointment: appointment => set(state => ({
        appointments: [appointment, ...state.appointments]
      }))
    }),
    {
      name: 'branchiq-customer-demo-v1'
    }
  )
)
