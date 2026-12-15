import { getReportTable } from './reportEngine'
import type { ReportData, ReportType } from './reportEngine'

export async function exportPDF(
  report: ReportData,
  type: ReportType,
  chartElement?: HTMLElement | null
) {

  const { jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  })

  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()

  doc.setFillColor(8, 12, 22)
  doc.rect(0, 0, width, 38, 'F')

  doc.setTextColor(45, 212, 191)
  doc.setFontSize(25)
  doc.text('BranchIQ AI', 14, 17)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.text(type, 14, 28)

  doc.setFontSize(9)
  doc.text('BANKING INTELLIGENCE PLATFORM', width - 14, 17, {
    align: 'right'
  })

  doc.setTextColor(70, 80, 95)
  doc.setFontSize(10)

  doc.text(`Generated: ${report.generatedAt}`, 14, 47)
  doc.text(`Forecast horizon: ${report.days} days`, 14, 53)
  doc.text('Synthetic demonstration data', 14, 59)

  const metrics = [
    ['Recorded Visits', report.totalVisits.toLocaleString()],
    ['Average Wait', `${report.averageWait} min`],
    ['Average Load', `${report.averageLoad}%`],
    ['Average Satisfaction', `${report.satisfaction}%`]
  ]

  metrics.forEach(([label, value], i) => {

    const x = 14 + i * 68

    doc.setFillColor(240, 246, 248)
    doc.roundedRect(x, 66, 63, 24, 3, 3, 'F')

    doc.setTextColor(90, 100, 115)
    doc.setFontSize(9)
    doc.text(label, x + 4, 73)

    doc.setTextColor(13, 148, 136)
    doc.setFontSize(17)
    doc.text(value, x + 4, 84)
  })

  const table = getReportTable(report, type)

  autoTable(doc, {
    startY: 99,
    head: [table.headers],
    body: table.rows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 118, 110],
      textColor: [255, 255, 255]
    },
    alternateRowStyles: {
      fillColor: [245, 248, 250]
    },
    styles: {
      fontSize: 10,
      cellPadding: 4
    },
    margin: { bottom: 18 }
  })

  doc.addPage()

  doc.setTextColor(15, 118, 110)
  doc.setFontSize(19)
  doc.text('Executive Insights', 14, 18)

  let y = 30

  report.insights.forEach((insight, i) => {

    doc.setTextColor(50, 60, 75)
    doc.setFontSize(11)

    const lines = doc.splitTextToSize(
      `${i + 1}. ${insight}`, width - 28
    )

    doc.text(lines, 14, y)
    y += lines.length * 6 + 7
  })

  doc.setFontSize(9)

  doc.text(
    'Model assumptions: 70 customers per staff per day; 85% target utilization.',
    14, y + 5
  )

  if (chartElement) {

    const { default: html2canvas } = await import('html2canvas')

    const canvas = await html2canvas(chartElement, {
      scale: 1.5,
      backgroundColor: '#101827',
      logging: false
    })

    if (canvas.width && canvas.height) {

      doc.addPage()

      doc.setTextColor(15, 118, 110)
      doc.setFontSize(19)
      doc.text('Analytical Visualizations', 14, 18)

      const scale = Math.min(
        (width - 28) / canvas.width,
        (height - 48) / canvas.height
      )

      doc.addImage(
        canvas.toDataURL('image/png'),
        'PNG',
        14, 27,
        canvas.width * scale,
        canvas.height * scale
      )
    }
  }

  const pages = doc.getNumberOfPages()

  for (let page = 1; page <= pages; page++) {

    doc.setPage(page)
    doc.setDrawColor(210, 220, 230)
    doc.line(14, height - 13, width - 14, height - 13)

    doc.setTextColor(100, 110, 125)
    doc.setFontSize(9)

    doc.text('BranchIQ AI | Synthetic Management Report',
      14, height - 7)

    doc.text(`Page ${page} of ${pages}`,
      width - 14, height - 7, { align: 'right' })
  }

  doc.save(`BranchIQ-${type.replace(/\s+/g, '-')}.pdf`)
}
