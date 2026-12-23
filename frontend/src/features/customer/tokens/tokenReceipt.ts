import type { CustomerToken } from '../store/customerStore'
import { displayToken } from './tokenEngine'

export async function downloadTokenReceipt(
  token: CustomerToken,
  branchName: string
) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()

  doc.setFillColor(8, 12, 22)
  doc.rect(0, 0, 210, 65, 'F')

  doc.setTextColor(45, 212, 191)
  doc.setFontSize(25)
  doc.text('BranchIQ AI', 18, 23)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.text('Digital Banking Token Receipt', 18, 35)

  doc.setFontSize(20)
  doc.text(displayToken(token.id), 18, 51)

  doc.setTextColor(30, 41, 59)
  doc.setFontSize(12)

  const details = [
    ['Branch', branchName],
    ['Service', token.service],
    ['Status', token.status],
    ['Booked at', new Date(token.createdAt).toLocaleString('en-IN')],
    ['Estimated wait at booking', `${token.estimatedWait ?? 0} minutes`],
    ['Service duration', `${token.serviceMinutes ?? 0} minutes`],
    ['Estimated customers ahead', String(token.customersAhead ?? 0)]
  ]

  details.forEach(([label, value], index) => {
    const y = 82 + index * 15

    doc.setFont('helvetica', 'bold')
    doc.text(label, 18, y)

    doc.setFont('helvetica', 'normal')
    doc.text(value, 95, y)

    doc.setDrawColor(225, 232, 240)
    doc.line(18, y + 5, 192, y + 5)
  })

  doc.setFontSize(9)
  doc.text('Full reference: ' + token.id, 18, 195)

  doc.setTextColor(100, 116, 139)
  doc.text('Synthetic demonstration receipt. Not a real banking token.', 18, 215)
  doc.text('Waiting times are estimates and may change.', 18, 222)

  doc.save(`BranchIQ-${displayToken(token.id)}.pdf`)
}
