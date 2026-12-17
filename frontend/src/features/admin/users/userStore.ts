import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useAdminStore } from '../store/adminStore'

export type UserRole = 'Admin' | 'Manager' | 'Customer'

export type ManagedUser = {
  id: string
  name: string
  email: string
  role: UserRole
  branchId: string
  status: 'Active' | 'Suspended'
  createdAt: string
}

export const permissions = [
  'View Dashboard',
  'Manage Branches',
  'Manage Employees',
  'Manage Users',
  'Manage Datasets',
  'Manage ML Models',
  'View Forecasts',
  'Manage Queues',
  'Book Appointments',
  'View Reports',
  'View Audit Logs',
  'Manage Settings'
]

const initialPermissions: Record<UserRole, string[]> = {
  Admin: [...permissions],
  Manager: [
    'View Dashboard',
    'View Forecasts',
    'Manage Queues',
    'View Reports'
  ],
  Customer: [
    'View Dashboard',
    'Book Appointments'
  ]
}

const initialUsers: ManagedUser[] = [
  {
    id: 'USR-001',
    name: 'Administrator',
    email: 'admin@branchiq.demo',
    role: 'Admin',
    branchId: '',
    status: 'Active',
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-002',
    name: 'Branch Manager',
    email: 'manager@branchiq.demo',
    role: 'Manager',
    branchId: 'VJA-001',
    status: 'Active',
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-003',
    name: 'Demo Customer',
    email: 'customer@branchiq.demo',
    role: 'Customer',
    branchId: '',
    status: 'Active',
    createdAt: new Date().toISOString()
  }
]

function logAction(action: string, description: string) {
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

type UserState = {
  users: ManagedUser[]
  rolePermissions: Record<UserRole, string[]>
  saveUser: (user: ManagedUser) => string | null
  toggleStatus: (id: string) => string | null
  togglePermission: (role: UserRole, permission: string) => void
  resetPermissions: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      users: initialUsers,
      rolePermissions: initialPermissions,

      saveUser: user => {
        const users = get().users
        const existing = users.find(u => u.id === user.id)

        if (users.some(u =>
          u.email.toLowerCase() === user.email.toLowerCase()
          && u.id !== user.id
        )) return 'Email already registered'

        if (user.id === 'USR-001' &&
            (user.role !== 'Admin' || user.status !== 'Active')) {
          return 'Primary administrator cannot be demoted or suspended'
        }

        if (user.role === 'Manager' &&
            !useAdminStore.getState().branches.some(
              b => b.id === user.branchId && b.active
            )) {
          return 'Select an active branch for this manager'
        }

        set({
          users: existing
            ? users.map(u => u.id === user.id ? user : u)
            : [...users, user]
        })

        logAction(
          existing ? 'UPDATE_USER' : 'CREATE_USER',
          `${user.name} (${user.role})`
        )

        return null
      },

      toggleStatus: id => {
        if (id === 'USR-001') {
          return 'Primary administrator cannot be suspended'
        }

        const user = get().users.find(u => u.id === id)

        if (!user) return 'User not found'

        const status = user.status === 'Active'
          ? 'Suspended' : 'Active'

        set(state => ({
          users: state.users.map(u =>
            u.id === id ? { ...u, status } : u
          )
        }))

        logAction(
          status === 'Active' ? 'ACTIVATE_USER' : 'SUSPEND_USER',
          user.email
        )

        return null
      },

      togglePermission: (role, permission) => {
        if (role === 'Admin') return

        set(state => {
          const current = state.rolePermissions[role]

          return {
            rolePermissions: {
              ...state.rolePermissions,
              [role]: current.includes(permission)
                ? current.filter(p => p !== permission)
                : [...current, permission]
            }
          }
        })

        logAction('UPDATE_PERMISSION', `${role}: ${permission}`)
      },

      resetPermissions: () => {
        set({ rolePermissions: initialPermissions })
        logAction('RESET_PERMISSIONS', 'Restored default permissions')
      }
    }),

    { name: 'branchiq-users-v1' }
  )
)
