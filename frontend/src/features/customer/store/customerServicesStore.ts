import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type DigitalActivity = {
  id: string
  service: string
  timestamp: string
  minutesSaved: number
}

export type Feedback = {
  id: string
  branchId: string
  rating: number
  category: string
  comment: string
  sentiment: 'Positive' | 'Neutral' | 'Negative'
  timestamp: string
}

export type SupportTicket = {
  id: string
  subject: string
  description: string
  category: string
  status: 'Open' | 'Closed'
  timestamp: string
}

export type CustomerProfile = {
  name: string
  email: string
  phone: string
  city: string
  language: string
  emailAlerts: boolean
  queueAlerts: boolean
  appointmentAlerts: boolean
  recommendations: boolean
}

export const defaultProfile: CustomerProfile = {
  name: 'Demo Customer',
  email: 'customer@branchiq.demo',
  phone: '',
  city: 'Vijayawada',
  language: 'English',
  emailAlerts: true,
  queueAlerts: true,
  appointmentAlerts: true,
  recommendations: true
}

type ServicesState = {
  activities: DigitalActivity[]
  feedback: Feedback[]
  tickets: SupportTicket[]
  profile: CustomerProfile
  addActivity: (activity: DigitalActivity) => void
  addFeedback: (feedback: Feedback) => void
  addTicket: (ticket: SupportTicket) => void
  closeTicket: (id: string) => void
  saveProfile: (profile: CustomerProfile) => void
}

export const useCustomerServices = create<ServicesState>()(
  persist(
    set => ({
      activities: [],
      feedback: [],
      tickets: [],
      profile: defaultProfile,

      addActivity: activity => set(s => ({
        activities: [activity, ...s.activities]
      })),

      addFeedback: feedback => set(s => ({
        feedback: [feedback, ...s.feedback]
      })),

      addTicket: ticket => set(s => ({
        tickets: [ticket, ...s.tickets]
      })),

      closeTicket: id => set(s => ({
        tickets: s.tickets.map(t =>
          t.id === id ? { ...t, status: 'Closed' } : t
        )
      })),

      saveProfile: profile => set({ profile })
    }),
    {
      name: 'branchiq-customer-services-v1'
    }
  )
)
