import { format, addDays } from 'date-fns'
import { services } from '../../queue/queueEngine'
import type { AdminBranch } from '../../admin/store/adminStore'
import type { GlobalConfig } from '../../admin/settings/globalSettingsEngine'
import type { CustomerAppointment } from '../store/customerStore'

export { services }

export type AppointmentSlot = {
  time: string
  label: string
  load: number
  available: boolean
}

export function todayDate() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function maximumDate() {
  return format(addDays(new Date(), 30), 'yyyy-MM-dd')
}

export function isFutureAppointment(date: string, time: string) {
  return new Date(`${date}T${time}`).getTime() > Date.now()
}

export function formatTime(time: string) {
  return format(new Date(`2000-01-01T${time}`), 'hh:mm a')
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function toTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export function generateSlots(
  branch: AdminBranch,
  date: string,
  config: GlobalConfig,
  appointments: CustomerAppointment[],
  excludeId = ''
): AppointmentSlot[] {
  const slots: AppointmentSlot[] = []

  const start = toMinutes(config.openingTime)
  const end = toMinutes(config.closingTime)

  const day = new Date(`${date}T12:00:00`).getDay()

  if (
    day === 0 ||
    date < todayDate() ||
    date > maximumDate()
  ) return slots

  for (let minute = start; minute + 30 <= end; minute += 30) {
    const time = toTime(minute)
    const hour = minute / 60

    const peak = hour >= 11 && hour < 14
    const afternoon = hour >= 14

    const load = Math.min(
      100,
      Math.max(
        10,
        Math.round(branch.load * (peak ? 1.1 : afternoon ? 0.65 : 0.8))
      )
    )

    const conflict = appointments.some(a =>
      a.id !== excludeId &&
      a.status === 'Booked' &&
      a.date === date &&
      a.time === time
    )

    slots.push({
      time,
      label: formatTime(time),
      load,
      available:
        !conflict &&
        branch.active &&
        branch.counters > 0 &&
        !config.maintenanceMode &&
        isFutureAppointment(date, time)
    })
  }

  return slots
}

export function recommendSlot(slots: AppointmentSlot[]) {
  return [...slots]
    .filter(s => s.available)
    .sort((a, b) => a.load - b.load)[0]
}

export function createAppointment(
  branchId: string,
  service: string,
  date: string,
  time: string
): CustomerAppointment {
  return {
    id: `APT-${crypto.randomUUID().toUpperCase()}`,
    branchId,
    service,
    date,
    time,
    status: 'Booked'
  }
}

export function appointmentReference(id: string) {
  return id.slice(0, 12)
}
