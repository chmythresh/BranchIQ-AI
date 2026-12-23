import { useState } from 'react'
import {
  format, addMonths, startOfMonth, endOfMonth,
  startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth
} from 'date-fns'

import { motion } from 'framer-motion'

import {
  CalendarDays, Clock, Building2, Sparkles,
  ChevronLeft, ChevronRight, CheckCircle2,
  Download, History, XCircle, RefreshCw,
  AlertTriangle
} from 'lucide-react'

import { useAdminStore } from '../../admin/store/adminStore'
import { useGlobalSettings } from '../../admin/settings/globalSettingsStore'
import { useCustomerStore } from '../store/customerStore'
import type { CustomerAppointment } from '../store/customerStore'

import {
  services,
  todayDate,
  maximumDate,
  generateSlots,
  recommendSlot,
  createAppointment,
  appointmentReference,
  isFutureAppointment,
  formatTime
} from './appointmentEngine'

import { downloadAppointmentReceipt } from './appointmentReceipt'

import './AppointmentBooking.css'

export default function AppointmentBooking() {
  const branches = useAdminStore(s => s.branches)
  const config = useGlobalSettings(s => s.configuration)

  const appointments = useCustomerStore(s => s.appointments)
  const preferred = useCustomerStore(s => s.preferredBranch)
  const setPreferred = useCustomerStore(s => s.setPreferredBranch)

  const addAppointment = useCustomerStore(s => s.addAppointment)
  const cancelAppointment = useCustomerStore(s => s.cancelAppointment)
  const rescheduleAppointment = useCustomerStore(s => s.rescheduleAppointment)

  const available = branches.filter(b => b.active && b.counters > 0)

  const [branchId, setBranchId] = useState(preferred)
  const [service, setService] = useState(services[0].name)
  const [date, setDate] = useState(todayDate())
  const [time, setTime] = useState('')
  const [month, setMonth] = useState(new Date())
  const [editingId, setEditingId] = useState('')
  const [confirmedId, setConfirmedId] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('All')

  const branch = available.find(b => b.id === branchId)
    ?? available[0]

  const slots = branch
    ? generateSlots(branch, date, config, appointments, editingId)
    : []

  const recommended = recommendSlot(slots)

  const selectedSlot = slots.find(s =>
    s.time === time && s.available
  )

  const confirmed = appointments.find(a => a.id === confirmedId)

  const upcoming = appointments.filter(a =>
    a.status === 'Booked' &&
    isFutureAppointment(a.date, a.time)
  )

  const history = appointments.filter(a =>
    filter === 'All' || a.status === filter
  )

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  })

  function branchName(id: string) {
    return branches.find(b => b.id === id)?.name ?? id
  }

  function chooseDate(value: string) {
    setDate(value)
    setTime('')
  }

  function book() {
    if (!branch || !selectedSlot || config.maintenanceMode) return

    if (!isFutureAppointment(date, time)) {
      setMessage('Please select a future appointment time.')
      return
    }

    const freshSlots = generateSlots(
      branch,
      date,
      config,
      useCustomerStore.getState().appointments,
      editingId
    )

    if (!freshSlots.some(s => s.time === time && s.available)) {
      setMessage('This time slot is no longer available.')
      return
    }

    const appointment = createAppointment(
      branch.id, service, date, time
    )

    if (editingId) appointment.id = editingId

    const success = editingId
      ? rescheduleAppointment(appointment)
      : addAppointment(appointment)

    if (!success) {
      setMessage('Booking conflict. Please choose another time.')
      return
    }

    setPreferred(branch.id)
    setConfirmedId(appointment.id)
    setMessage(
      editingId
        ? 'Appointment rescheduled successfully.'
        : 'Your appointment has been confirmed successfully.'
    )

    setEditingId('')
    setTime('')
  }

  function edit(appointment: CustomerAppointment) {
    setEditingId(appointment.id)
    setBranchId(appointment.branchId)
    setService(appointment.service)
    setDate(appointment.date)
    setMonth(new Date(`${appointment.date}T12:00:00`))
    setTime(appointment.time)
    setConfirmedId('')
    setMessage('Choose a new date or time to reschedule.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function receipt(appointment: CustomerAppointment) {
    try {
      await downloadAppointmentReceipt(
        appointment,
        branchName(appointment.branchId)
      )
    } catch {
      setMessage('Unable to download receipt. Please try again.')
    }
  }

  function cancel(appointment: CustomerAppointment) {
    if (!window.confirm('Cancel this appointment?')) return

    cancelAppointment(appointment.id)

    if (editingId === appointment.id) setEditingId('')

    setMessage('Your appointment has been cancelled.')
  }

  return (
    <div className="ab-root">

      <motion.section
        className="ab-hero"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="ab-eyebrow">
            <Sparkles size={16} /> INTELLIGENT SCHEDULING
          </div>
          <h1>Banking on your schedule.</h1>
          <p>Reserve your visit and make every minute count.</p>
        </div>
        <div className="ab-hero-icon">
          <CalendarDays size={65} />
        </div>
      </motion.section>

      <div className="ab-kpis">
        <div className="ab-card">
          <CalendarDays color="#2dd4bf" />
          <span>Upcoming Appointments</span>
          <strong>{upcoming.length}</strong>
        </div>

        <div className="ab-card">
          <CheckCircle2 color="#60a5fa" />
          <span>Completed Appointments</span>
          <strong>
            {appointments.filter(a => a.status === 'Completed').length}
          </strong>
        </div>

        <div className="ab-card">
          <History color="#a78bfa" />
          <span>Total Reservations</span>
          <strong>{appointments.length}</strong>
        </div>
      </div>

      {message && (
        <div className="ab-message" role="status">{message}</div>
      )}

      {config.maintenanceMode && (
        <div className="ab-warning">
          <AlertTriangle size={18} />
          {config.maintenanceMessage}
        </div>
      )}

      {editingId && (
        <div className="ab-message ab-edit">
          <span>Rescheduling {appointmentReference(editingId)}</span>
          <button onClick={() => {
            setEditingId('')
            setTime('')
            setMessage('')
          }}>Cancel editing</button>
        </div>
      )}

      <div className="ab-grid">

        <section className="ab-card">
          <div className="ab-eyebrow">
            <Building2 size={16} /> VISIT DETAILS
          </div>

          <h2>Choose your branch</h2>

          <select
            aria-label="Bank branch"
            value={branch?.id ?? ''}
            onChange={e => {
              setBranchId(e.target.value)
              setTime('')
            }}
          >
            {!available.length && (
              <option value="">No available branches</option>
            )}

            {available.map(b => (
              <option key={b.id} value={b.id}>
                {b.name} - {b.city}
              </option>
            ))}
          </select>

          <h2>Banking service</h2>

          <select
            aria-label="Banking service"
            value={service}
            onChange={e => setService(e.target.value)}
          >
            {services.map(s => (
              <option key={s.name} value={s.name}>{s.name}</option>
            ))}
          </select>

          <div className="ab-calendar-heading">
            <h2>{format(month, 'MMMM yyyy')}</h2>
            <div>
              <button
                aria-label="Previous month"
                disabled={
                  format(month, 'yyyy-MM') <= todayDate().slice(0, 7)
                }
                onClick={() => setMonth(addMonths(month, -1))}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                aria-label="Next month"
                disabled={
                  format(month, 'yyyy-MM') >= maximumDate().slice(0, 7)
                }
                onClick={() => setMonth(addMonths(month, 1))}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="ab-calendar">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
              .map(day => (
                <span className="ab-day-label" key={day}>{day}</span>
              ))}

            {days.map(day => {
              const value = format(day, 'yyyy-MM-dd')

              const disabled =
                !isSameMonth(day, month) ||
                value < todayDate() ||
                value > maximumDate() ||
                day.getDay() === 0

              return (
                <button
                  key={value}
                  disabled={disabled}
                  aria-label={value}
                  aria-pressed={date === value}
                  className={date === value ? 'ab-selected' : ''}
                  onClick={() => chooseDate(value)}
                >
                  {format(day, 'd')}
                </button>
              )
            })}
          </div>

          <p className="ab-muted">
            Book up to 30 days in advance. Sundays are unavailable
            in this demonstration schedule.
          </p>
        </section>

        <section className="ab-card">

          <div className="ab-eyebrow">
            <Clock size={16} /> SMART TIME SLOTS
          </div>

          <h2>{format(new Date(`${date}T12:00:00`), 'EEEE, dd MMMM')}</h2>

          <p className="ab-muted">
            Banking hours: {formatTime(config.openingTime)} -
            {' '}{formatTime(config.closingTime)}
          </p>

          {recommended && config.autoRecommendations && (
            <button
              className="ab-recommendation"
              onClick={() => setTime(recommended.time)}
            >
              <Sparkles size={23} />
              <div>
                <span>RECOMMENDED TIME</span>
                <strong>{recommended.label}</strong>
                <small>
                  Estimated congestion: {recommended.load}%
                </small>
              </div>
              <ChevronRight size={20} />
            </button>
          )}

          <div className="ab-slots">
            {slots.map(slot => (
              <button
                key={slot.time}
                disabled={!slot.available}
                aria-pressed={time === slot.time}
                className={`ab-slot ${
                  time === slot.time ? 'ab-selected' : ''
                }`}
                onClick={() => setTime(slot.time)}
              >
                <strong>{slot.label}</strong>
                <span>
                  {!slot.available
                    ? 'Unavailable'
                    : slot.load >= config.criticalThreshold
                      ? 'High demand'
                      : slot.load >= 75
                        ? 'Moderate'
                        : 'Low demand'}
                </span>
              </button>
            ))}
          </div>

          {!slots.some(s => s.available) && (
            <p className="ab-muted">
              No available slots. Choose another date or branch.
            </p>
          )}

          <div className="ab-summary">
            <div><span>Branch</span><strong>{branch?.name ?? '-'}</strong></div>
            <div><span>Service</span><strong>{service}</strong></div>
            <div><span>Date</span><strong>{date}</strong></div>
            <div><span>Time</span><strong>{selectedSlot?.label ?? 'Select a slot'}</strong></div>
            <div><span>Duration</span><strong>30 minutes</strong></div>
          </div>

          <button
            className="ab-primary"
            disabled={!selectedSlot || !branch || config.maintenanceMode}
            onClick={book}
          >
            <CalendarDays size={19} />
            {editingId ? 'Confirm Rescheduling' : 'Confirm Appointment'}
          </button>

        </section>
      </div>

      {confirmed && (
        <motion.section
          className="ab-confirmation"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <CheckCircle2 size={44} color="#2dd4bf" />

          <div className="ab-eyebrow">
            APPOINTMENT {confirmed.status.toUpperCase()}
          </div>

          <h2>{appointmentReference(confirmed.id)}</h2>

          <h3>{branchName(confirmed.branchId)}</h3>

          <div className="ab-confirmation-details">
            <div><span>Service</span><strong>{confirmed.service}</strong></div>
            <div><span>Date</span><strong>{confirmed.date}</strong></div>
            <div><span>Time</span><strong>{formatTime(confirmed.time)}</strong></div>
          </div>

          <button
            className="ab-primary"
            onClick={() => receipt(confirmed)}
          >
            <Download size={18} /> Download Appointment PDF
          </button>
        </motion.section>
      )}

      <section className="ab-card">
        <div className="ab-history-heading">
          <div>
            <div className="ab-eyebrow">
              <History size={16} /> YOUR RESERVATIONS
            </div>
            <h2>Appointment History</h2>
          </div>

          <select
            aria-label="Filter appointments"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            {['All', 'Booked', 'Completed', 'Cancelled'].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        {!history.length ? (
          <div className="ab-empty">
            <CalendarDays size={45} />
            <h3>No appointments found</h3>
            <p>Your scheduled visits will appear here.</p>
          </div>
        ) : (
          <div className="ab-table-scroll">
            <table className="ab-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Branch</th>
                  <th>Service</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map(a => (
                  <tr key={a.id}>
                    <td>{appointmentReference(a.id)}</td>
                    <td>{branchName(a.branchId)}</td>
                    <td>{a.service}</td>
                    <td>{a.date}<br />{formatTime(a.time)}</td>
                    <td>
                      <span className={`ab-status ${a.status.toLowerCase()}`}>
                        {a.status === 'Booked' &&
                          !isFutureAppointment(a.date, a.time)
                          ? 'Past booking'
                          : a.status}
                      </span>
                    </td>
                    <td>
                      <div className="ab-actions">
                        <button
                          title="Download PDF"
                          aria-label="Download PDF"
                          onClick={() => receipt(a)}
                        >
                          <Download size={17} />
                        </button>

                        {a.status === 'Booked' &&
                          isFutureAppointment(a.date, a.time) && (
                          <>
                            <button
                              title="Reschedule"
                              aria-label="Reschedule"
                              onClick={() => edit(a)}
                            >
                              <RefreshCw size={17} />
                            </button>
                            <button
                              title="Cancel appointment"
                              aria-label="Cancel appointment"
                              onClick={() => cancel(a)}
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="ab-muted">
        BranchIQ AI - Synthetic demonstration environment.
        Appointment availability and congestion are simulated.
      </p>

    </div>
  )
}
