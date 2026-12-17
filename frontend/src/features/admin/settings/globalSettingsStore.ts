import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useAdminStore } from '../store/adminStore'

import {
  globalDefaults,
  validateConfig
} from './globalSettingsEngine'

import type { GlobalConfig } from './globalSettingsEngine'

type GlobalSettingsState = {
  configuration: GlobalConfig
  updatedAt: string | null
  save: (config: GlobalConfig, action?: string) => void
  reset: () => void
}

function recordAudit(action: string, description: string) {
  useAdminStore.setState(state => ({
    auditLogs: [
      {
        id: crypto.randomUUID(),
        action,
        description,
        timestamp: new Date().toISOString()
      },
      ...state.auditLogs
    ]
  }))
}

export const useGlobalSettings = create<GlobalSettingsState>()(
  persist(
    (set, get) => ({
      configuration: { ...globalDefaults },
      updatedAt: null,

      save: (config, action = 'UPDATE_SETTINGS') => {
        const validated = validateConfig(config)
        const previous = get().configuration

        const changed = (
          Object.keys(validated) as (keyof GlobalConfig)[]
        ).filter(key => previous[key] !== validated[key])

        if (!changed.length) return

        set({
          configuration: validated,
          updatedAt: new Date().toISOString()
        })

        recordAudit(
          action,
          `Updated global configuration: ${changed.join(', ')}`
        )
      },

      reset: () => {
        get().save({ ...globalDefaults }, 'RESET_SETTINGS')
      }
    }),
    {
      name: 'branchiq-global-settings-v1',
      partialize: state => ({
        configuration: state.configuration,
        updatedAt: state.updatedAt
      })
    }
  )
)
