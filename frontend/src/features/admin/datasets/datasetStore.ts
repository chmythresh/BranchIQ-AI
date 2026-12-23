import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useAdminStore } from '../store/adminStore'
import type { DataRow } from './datasetEngine'

export type Dataset = {
  id: string
  name: string
  source: 'Synthetic' | 'Uploaded'
  createdAt: string
  columns: string[]
  rows: DataRow[]
}

type DatasetState = {
  datasets: Dataset[]
  addDataset: (dataset: Dataset) => string | null
  removeDataset: (id: string) => void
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

export const useDatasetStore = create<DatasetState>()(
  persist(
    (set, get) => ({
      datasets: [],

      addDataset: dataset => {
        const next = [...get().datasets, dataset]

        const bytes = new Blob([
          JSON.stringify(next)
        ]).size

        if (bytes > 1500000) {
          return 'Demo storage limit reached. Remove an old dataset.'
        }

        set({ datasets: next })

        audit(
          'CREATE_DATASET',
          `${dataset.name}: ${dataset.rows.length} records`
        )

        return null
      },

      removeDataset: id => {
        const dataset = get().datasets.find(d => d.id === id)

        if (!dataset) return

        set(state => ({
          datasets: state.datasets.filter(d => d.id !== id)
        }))

        audit('DELETE_DATASET', dataset.name)
      }
    }),
    { name: 'branchiq-datasets-v1' }
  )
)
