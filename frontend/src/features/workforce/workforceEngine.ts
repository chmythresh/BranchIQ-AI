import { useSettings } from '../settings/settingsStore'

export const workforceBranches = [
  { id: 'VJA-001', name: 'Vijayawada Central', demand: 465, staff: 6 },
  { id: 'HYD-001', name: 'Hyderabad Main', demand: 620, staff: 8 },
  { id: 'GNT-001', name: 'Guntur City', demand: 280, staff: 5 },
  { id: 'VSK-001', name: 'Visakhapatnam', demand: 510, staff: 7 },
  { id: 'TPT-001', name: 'Tirupati Central', demand: 310, staff: 5 }
]

export function optimizeWorkforce(demand: number, staff: number) {
  const preferences = useSettings.getState().preferences
  const productivity = preferences.productivity
  const target = preferences.targetUtilization / 100
  const capacity = staff * productivity
  const required = Math.ceil(demand / (productivity * target))

  return {
    capacity,
    required,
    shortage: Math.max(0, required - staff),
    utilization: Math.round(demand / capacity * 100),
    optimizedCapacity: required * productivity,
    optimizedUtilization: Math.round(
      demand / (required * productivity) * 100
    )
  }
}

export function createSchedule(staff: number) {
  const skills = [
    'Cash Services',
    'Customer Support',
    'Account Services',
    'Loan Services',
    'KYC Verification'
  ]

  return Array.from({ length: staff }, (_, i) => ({
    id: `EMP-${String(i + 1).padStart(3, '0')}`,
    name: `Employee ${i + 1}`,
    skill: skills[i % skills.length],
    counter: i + 1,
    shift: '09:00 - 17:00',
    status: 'Assigned'
  }))
}

