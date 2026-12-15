import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Preferences = {
  displayName: string
  department: string
  branch: string
  accent: string
  compactMode: boolean
  animations: boolean
  congestionAlerts: boolean
  forecastAlerts: boolean
  staffingAlerts: boolean
  customerAlerts: boolean
  forecastHorizon: number
  targetUtilization: number
  criticalThreshold: number
  productivity: number
  openingTime: string
  closingTime: string
  counterCapacity: number
}

export const defaults: Preferences = {
  displayName: 'Branch Manager',
  department: 'Banking Operations',
  branch: 'VJA-001',
  accent: '#2dd4bf',
  compactMode: false,
  animations: true,
  congestionAlerts: true,
  forecastAlerts: true,
  staffingAlerts: true,
  customerAlerts: true,
  forecastHorizon: 14,
  targetUtilization: 85,
  criticalThreshold: 90,
  productivity: 70,
  openingTime: '09:00',
  closingTime: '17:00',
  counterCapacity: 6
}

type SettingsState = {
  preferences: Preferences
  update: (values: Partial<Preferences>) => void
  reset: () => void
}

export const useSettings = create<SettingsState>()(
  persist(
    set => ({
      preferences: { ...defaults },

      update: values => set(state => ({
        preferences: {
          ...state.preferences,
          ...values
        }
      })),

      reset: () => set({
        preferences: { ...defaults }
      })
    }),
    {
      name: 'branchiq-manager-settings-v1',
      partialize: state => ({
        preferences: state.preferences
      })
    }
  )
)
