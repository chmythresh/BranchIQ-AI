import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { branchNetwork } from '../../branches/branchEngine'
import type { Branch } from '../../branches/branchEngine'

export type AdminBranch = Branch & {
  active: boolean
}

export type AuditRecord = {
  id: string
  action: string
  description: string
  timestamp: string
}

type AdminState = {
  branches: AdminBranch[]
  auditLogs: AuditRecord[]
  addBranch: (branch: AdminBranch) => boolean
  updateBranch: (id: string, branch: AdminBranch) => boolean
  toggleBranch: (id: string) => void
}

function audit(action: string, description: string): AuditRecord {
  return {
    id: crypto.randomUUID(),
    action,
    description,
    timestamp: new Date().toISOString()
  }
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      branches: branchNetwork.map(branch => ({
        ...branch,
        active: true
      })),

      auditLogs: [],

      addBranch: branch => {
        if (get().branches.some(b => b.id === branch.id)) {
          return false
        }

        set(state => ({
          branches: [...state.branches, branch],
          auditLogs: [
            audit('CREATE_BRANCH', `Created ${branch.name}`),
            ...state.auditLogs
          ]
        }))

        return true
      },

      updateBranch: (id, branch) => {
        if (!get().branches.some(b => b.id === id)) {
          return false
        }

        if (get().branches.some(b =>
          b.id === branch.id && b.id !== id
        )) {
          return false
        }

        set(state => ({
          branches: state.branches.map(b =>
            b.id === id ? branch : b
          ),
          auditLogs: [
            audit('UPDATE_BRANCH', `Updated ${branch.name}`),
            ...state.auditLogs
          ]
        }))

        return true
      },

      toggleBranch: id => {
        const branch = get().branches.find(b => b.id === id)

        if (!branch) return

        set(state => ({
          branches: state.branches.map(b =>
            b.id === id ? { ...b, active: !b.active } : b
          ),
          auditLogs: [
            audit(
              branch.active ? 'DEACTIVATE_BRANCH' : 'ACTIVATE_BRANCH',
              branch.name
            ),
            ...state.auditLogs
          ]
        }))
      }
    }),

    {
      name: 'branchiq-admin-store-v1'
    }
  )
)
