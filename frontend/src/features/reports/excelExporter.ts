import { getReportTable } from './reportEngine'
import type { ReportData, ReportType } from './reportEngine'

export async function exportExcel(report: ReportData) {

  const ExcelJS = await import('exceljs')

  const workbook = new ExcelJS.Workbook()

  workbook.creator = 'BranchIQ AI'
  workbook.created = new Date()

  const summary = workbook.addWorksheet('Executive Summary')

  summary.addRows([
    ['BranchIQ AI', 'Management Report'],
    ['Generated', report.generatedAt],
    ['Data source', 'Synthetic demonstration data'],
    ['Forecast horizon', report.days],
    ['Recorded visits', report.totalVisits],
    ['Average waiting (min)', report.averageWait],
    ['Average capacity load (%)', report.averageLoad],
    ['Average satisfaction (%)', report.satisfaction],
    ['Forecasted visits', report.totalForecast],
    ['Additional staff required', report.totalShortage]
  ])

  const types: ReportType[] = [
    'Branch Performance',
    'Demand Forecast',
    'Workforce Analysis',
    'Customer Experience'
  ]

  types.forEach(type => {

    const sheet = workbook.addWorksheet(type)
    const table = getReportTable(report, type)

    sheet.addRow(table.headers)
    sheet.addRows(table.rows)

    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: table.headers.length }
    }
  })

  const insights = workbook.addWorksheet('Executive Insights')

  insights.addRow(['Number', 'Recommendation'])

  report.insights.forEach((text, index) => {
    insights.addRow([index + 1, text])
  })

  workbook.eachSheet(sheet => {

    sheet.views = [{ state: 'frozen', ySplit: 1 }]

    const header = sheet.getRow(1)

    header.height = 28
    header.font = {
      bold: true,
      color: { argb: 'FFFFFFFF' }
    }

    header.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' }
    }

    header.alignment = {
      vertical: 'middle'
    }

    sheet.columns.forEach(column => {
      column.width = 26
    })

    sheet.getColumn(1).width = 32

    sheet.eachRow((row, index) => {

      if (index > 1 && index % 2 === 0) {

        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF0FDFA' }
        }
      }

      row.alignment = {
        vertical: 'middle',
        wrapText: true
      }

      if (index > 1) row.height = 30
    })
  })

  insights.getColumn(2).width = 100

  const buffer = await workbook.xlsx.writeBuffer()

  const blob = new Blob([new Uint8Array(buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'BranchIQ-Analytics.xlsx'
  link.click()

  URL.revokeObjectURL(url)
}
