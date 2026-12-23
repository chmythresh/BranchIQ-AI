import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useAdminStore } from '../store/adminStore'
import type { trainBaseline } from './modelEngine'

export type MLModel = {
  id: string
  name: string
  version: number
  dataset: string
  algorithm: 'Linear Regression'
  createdAt: string
  result: ReturnType<typeof trainBaseline>
}

type ModelState = {
  models: MLModel[]
  activeId: string
  addModel: (model: MLModel) => void
  activate: (id: string) => void
  removeModel: (id: string) => void
}

function audit(action: string, description: string) {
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

export const useModelStore = create<ModelState>()(
  persist(
    (set, get) => ({
      models: [],
      activeId: '',

      addModel: model => {
        set(state => ({
          models: [model, ...state.models]
        }))
        audit('TRAIN_MODEL', `${model.name} v${model.version}`)
      },

      activate: id => {
        const model = get().models.find(m => m.id === id)
        if (!model) return

        set({ activeId: id })
        audit('ACTIVATE_MODEL', model.name)
      },

      removeModel: id => {
        const model = get().models.find(m => m.id === id)

        if (!model || get().activeId === id) return

        set(state => ({
          models: state.models.filter(m => m.id !== id)
        }))

        audit('DELETE_MODEL', model.name)
      }
    }),
    { name: 'branchiq-models-v1' }
  )
)
