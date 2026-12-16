import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useAdminStore } from '../store/adminStore'

export const departments = [
  'Cash Services',
  'Customer Support',
  'Account Services',
  'Loan Services',
  'KYC Verification',
  'Branch Operations'
]

export type Employee = {
  id: string
  name: string
  email: string
  branchId: string
  department: string
  shift: string
  status: 'Active' | 'Inactive' | 'On Leave'
}

function seedEmployees(): Employee[] {
  return useAdminStore.getState().branches.flatMap(branch =>
    Array.from({ length: branch.staff }, (_, i) => ({
      id: `${branch.id}-E${String(i + 1).padStart(3, '0')}`,
      name: `Employee ${branch.id}-${i + 1}`,
      email: `${branch.id.toLowerCase()}.emp${i + 1}@branchiq.demo`,
      branchId: branch.id,
      department: departments[i % departments.length],
      shift: '09:00 - 17:00',
      status: 'Active' as const
    }))
  )
}

function syncWorkforce(employees: Employee[], action: string, description: string) {
  useAdminStore.setState(state => ({
    branches: state.branches.map(branch => ({
      ...branch,
      staff: employees.filter(e =>
        e.branchId === branch.id && e.status !== 'Inactive'
      ).length
    })),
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

type EmployeeState = {
  employees: Employee[]
  saveEmployee: (employee: Employee, editingId?: string) => string | null
}

export const useEmployeeStore = create<EmployeeState>()(
  persist(
    (set, get) => ({
      employees: seedEmployees(),

      saveEmployee: (employee, editingId) => {
        const employees = get().employees

        if (employees.some(e =>
          e.id === employee.id && e.id !== editingId
        )) return 'Employee ID already exists'

        if (employees.some(e =>
          e.email.toLowerCase() === employee.email.toLowerCase()
          && e.id !== editingId
        )) return 'Email already exists'

        const branch = useAdminStore.getState().branches.find(
          b => b.id === employee.branchId
        )

        if (!branch) return 'Invalid branch'

        if (!branch.active && employee.status === 'Active') {
          return 'Cannot assign active staff to an inactive branch'
        }

        const next = editingId
          ? employees.map(e => e.id === editingId ? employee : e)
          : [...employees, employee]

        set({ employees: next })

        syncWorkforce(
          next,
          editingId ? 'UPDATE_EMPLOYEE' : 'CREATE_EMPLOYEE',
          `${employee.name} (${employee.id})`
        )

        return null
      }
    }),
    { name: 'branchiq-employees-v1' }
  )
)
