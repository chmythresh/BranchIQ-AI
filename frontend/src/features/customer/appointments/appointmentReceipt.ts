import type { CustomerAppointment } from '../store/customerStore'
import { appointmentReference, formatTime } from './appointmentEngine'

export async function downloadAppointmentReceipt(
  appointment: CustomerAppointment,
  branchName: string
) {
  const { jsPDF } = await import('jspdf')

  const doc = new jsPDF()

  doc.setFillColor(8, 12, 22)
  doc.rect(0, 0, 210, 65, 'F')

  doc.setTextColor(45, 212, 191)
  doc.setFontSize(26)
  doc.text('BranchIQ AI', 18, 23)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(15)
  doc.text('Banking Appointment Confirmation', 18, 37)

  doc.setFontSize(20)
  doc.text(appointmentReference(appointment.id), 18, 53)

  doc.setTextColor(30, 41, 59)
  doc.setFontSize(12)

  const details = [
    ['Branch', branchName],
    ['Banking service', appointment.service],
    ['Appointment date', appointment.date],
    ['Appointment time', formatTime(appointment.time)],
    ['Reserved duration', '30 minutes'],
    ['Status', appointment.status]
  ]

  details.forEach(([label, value], index) => {
    const y = 83 + index * 16

    doc.setFont('helvetica', 'bold')
    doc.text(label, 18, y)

    doc.setFont('helvetica', 'normal')
    doc.text(value, 92, y)

    doc.setDrawColor(225, 232, 240)
    doc.line(18, y + 6, 192, y + 6)
  })

  doc.setFontSize(10)
  doc.text('Visit instructions', 18, 192)
  doc.text('Please arrive 10 minutes before your scheduled appointment.', 18, 202)

  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text('Reference: ' + appointment.id, 18, 220)
  doc.text('Synthetic demonstration. Not a real banking reservation.', 18, 232)

  doc.save(`BranchIQ-${appointmentReference(appointment.id)}.pdf`)
}
