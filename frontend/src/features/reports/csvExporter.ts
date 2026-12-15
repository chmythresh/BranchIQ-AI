import { getReportTable } from './reportEngine'
import type { ReportData, ReportType } from './reportEngine'

export function exportCSV(
  report: ReportData,
  type: ReportType
) {

  const table = getReportTable(report, type)

  const escape = (value: string | number) => {
    const text = String(value)
    const safe = /^[=+@-]/.test(text) && typeof value === 'string'
      ? "'" + text
      : text

    return '"' + safe.replace(/"/g, '""') + '"'
  }

  const content = [
    table.headers.map(escape).join(','),
    ...table.rows.map(row => row.map(escape).join(','))
  ].join('\r\n')

  const blob = new Blob(['\uFEFF', content], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `BranchIQ-${type.replace(/\s+/g, '-')}.csv`
  link.click()

  URL.revokeObjectURL(url)
}
