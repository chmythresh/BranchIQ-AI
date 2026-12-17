import type { AuditRecord } from '../store/adminStore'

export function getAuditModule(action: string) {
  const value = action.toUpperCase()

  if (value.includes('BRANCH')) return 'Branches'
  if (value.includes('EMPLOYEE')) return 'Employees'
  if (value.includes('USER') || value.includes('ROLE')) return 'Users'
  if (value.includes('DATASET')) return 'Datasets'
  if (value.includes('MODEL')) return 'ML Models'
  if (value.includes('SETTING')) return 'Settings'
  if (value.includes('SYSTEM')) return 'System'

  return 'Other'
}

export function formatAction(action: string) {
  return action.toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase())
}

export function getAuditColor(action: string) {
  if (/DELETE|DEACTIVATE|SUSPEND|REMOVE/i.test(action)) {
    return '#fb7185'
  }

  if (/CREATE|ADD|GENERATE|TRAIN|UPLOAD/i.test(action)) {
    return '#34d399'
  }

  if (/UPDATE|EDIT|TRANSFER/i.test(action)) {
    return '#60a5fa'
  }

  return '#a78bfa'
}

export function filterAuditLogs(
  records: AuditRecord[],
  search: string,
  module: string,
  period: string
) {
  const now = new Date()
  const cutoff = new Date(now)

  if (period === 'Today') {
    cutoff.setHours(0, 0, 0, 0)
  }

  if (period === 'Last 7 Days') {
    cutoff.setDate(cutoff.getDate() - 7)
  }

  if (period === 'Last 30 Days') {
    cutoff.setDate(cutoff.getDate() - 30)
  }

  const query = search.trim().toLowerCase()

  return records.filter(record => {
    const text = [
      record.id,
      record.action,
      formatAction(record.action),
      record.description,
      getAuditModule(record.action)
    ].join(' ').toLowerCase()

    const timestamp = new Date(record.timestamp).getTime()

    return text.includes(query)
      && (module === 'All Modules'
        || getAuditModule(record.action) === module)
      && (period === 'All Dates'
        || (timestamp >= cutoff.getTime()
          && timestamp <= now.getTime()))
  }).sort((a, b) =>
    new Date(b.timestamp).getTime()
    - new Date(a.timestamp).getTime()
  )
}

export function getModuleDistribution(records: AuditRecord[]) {
  const counts: Record<string, number> = {}

  records.forEach(record => {
    const module = getAuditModule(record.action)
    counts[module] = (counts[module] || 0) + 1
  })

  return Object.entries(counts).map(([module, events]) => ({
    module,
    events
  }))
}

export function getActivityTrend(records: AuditRecord[]) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))

    const key = date.toDateString()

    return {
      date: date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      }),
      events: records.filter(record =>
        new Date(record.timestamp).toDateString() === key
      ).length
    }
  })
}

function download(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type })
  )

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function csvCell(value: string) {
  const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(value)
    ? "'" + value
    : value

  return '"' + safe.replace(/"/g, '""') + '"'
}

export function exportAuditCSV(records: AuditRecord[]) {
  const rows = [
    ['Event ID', 'Action', 'Module', 'Description', 'Timestamp'],
    ...records.map(record => [
      record.id,
      record.action,
      getAuditModule(record.action),
      record.description,
      record.timestamp
    ])
  ]

  download(
    rows.map(row => row.map(csvCell).join(',')).join('\r\n'),
    'BranchIQ-Audit-Logs.csv',
    'text/csv;charset=utf-8'
  )
}

export function exportAuditJSON(records: AuditRecord[]) {
  download(
    JSON.stringify({
      exportedAt: new Date().toISOString(),
      environment: 'Frontend Demonstration',
      totalEvents: records.length,
      records
    }, null, 2),
    'BranchIQ-Audit-Logs.json',
    'application/json'
  )
}
