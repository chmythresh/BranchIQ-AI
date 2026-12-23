export type DataRow = Record<string, string>

export const requiredFeatures = [
  'date',
  'branch_id',
  'service',
  'customer_visits',
  'waiting_time',
  'active_counters',
  'satisfaction'
]

export function analyzeDataset(rows: DataRow[], columns: string[]) {
  const seen = new Set<string>()

  let duplicates = 0
  let missing = 0
  let invalid = 0

  const numericFields = [
    'customer_visits',
    'waiting_time',
    'active_counters',
    'satisfaction'
  ]

  for (const row of rows) {
    const key = JSON.stringify(columns.map(c => row[c]))

    if (seen.has(key)) duplicates++
    seen.add(key)

    for (const column of columns) {
      const value = String(row[column] ?? '').trim()

      if (!value) {
        missing++
        continue
      }

      if (numericFields.includes(column)) {
        const n = Number(value)

        if (!Number.isFinite(n) || n < 0 ||
          (column === 'satisfaction' && n > 100)) {
          invalid++
        }
      }
    }
  }

  const cells = rows.length * columns.length

  const completeness = cells
    ? Math.round((1 - missing / cells) * 100)
    : 0

  const uniqueness = rows.length
    ? Math.round((1 - duplicates / rows.length) * 100)
    : 0

  const validity = cells
    ? Math.round((1 - invalid / cells) * 100)
    : 0

  const missingFeatures = requiredFeatures.filter(
    feature => !columns.includes(feature)
  )

  const quality = Math.round(
    completeness * 0.4 +
    uniqueness * 0.3 +
    validity * 0.3
  )

  return {
    missing,
    duplicates,
    invalid,
    completeness,
    uniqueness,
    validity,
    quality,
    missingFeatures,
    ready: rows.length >= 100 &&
      missingFeatures.length === 0 &&
      missing === 0 &&
      invalid === 0 &&
      duplicates === 0
  }
}

export function generateBankingData(
  count: number,
  branches: string[]
): DataRow[] {
  const services = [
    'Cash Deposit',
    'Cash Withdrawal',
    'Account Opening',
    'Loan Services',
    'KYC Update',
    'General Enquiry'
  ]

  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, 1))
    date.setUTCDate(date.getUTCDate() + Math.floor(i / 24))

    const visits = 30 + Math.floor(Math.random() * 470)
    const counters = 3 + Math.floor(Math.random() * 6)

    const wait = Math.round(
      4 + visits / (counters * 5) + Math.random() * 8
    )

    return {
      record_id: `REC-${String(i + 1).padStart(6, '0')}`,
      date: date.toISOString().slice(0, 10),
      branch_id: branches[i % branches.length],
      service: services[i % services.length],
      customer_visits: String(visits),
      waiting_time: String(wait),
      active_counters: String(counters),
      satisfaction: String(Math.max(40, 100 - wait))
    }
  })
}
