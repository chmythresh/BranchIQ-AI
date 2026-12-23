import { useState } from 'react'
import { CalendarDays } from 'lucide-react'

import { branchNetwork } from '../branches/branchEngine'
import { services } from '../queue/queueEngine'
import type { Appointment } from './customerData'

type Props = {
  appointments: Appointment[]
  onChange: (appointments: Appointment[]) => void
}

const slots = Array.from({ length: 14 }, (_, i) => {
  const hour = 9 + Math.floor(i / 2)
  const minute = i % 2 === 0 ? '00' : '30'
  return `${String(hour).padStart(2, '0')}:${minute}`
})

export default function AppointmentManager({
  appointments, onChange
}: Props) {
  const [customer, setCustomer] = useState('')
  const [branch, setBranch] = useState('VJA-001')
  const [service, setService] = useState(services[0].name)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const [message, setMessage] = useState('')

  const now = new Date()

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-')

  function book() {
    if (!customer.trim() || !date || !time) {
      setMessage('Please complete all appointment fields.')
      return
    }

    if (new Date(`${date}T${time}`).getTime() <= Date.now()) {
      setMessage('Please select a future appointment time.')
      return
    }

    const occupied = appointments.some(a =>
      a.branch === branch &&
      a.date === date &&
      a.time === time &&
      a.status !== 'Cancelled'
    )

    if (occupied) {
      setMessage('This branch time slot is already reserved.')
      return
    }

    onChange([
      ...appointments,
      {
        id: `APT-${crypto.randomUUID().slice(0, 8)}`,
        customer: customer.trim(),
        branch,
        service,
        date,
        time,
        status: 'Scheduled'
      }
    ])

    setCustomer('')
    setMessage('Appointment added to the demo schedule.')
  }

  return (
    <section className="bi-card">

      <div className="bi-card-heading">
        <div>
          <h3><CalendarDays size={19} /> Appointment Scheduler</h3>
          <p>Manage planned customer visits</p>
        </div>
      </div>

      <div className="cx-form-grid">

        <label>
          Customer Name
          <input value={customer}
            placeholder="Demo customer name"
            maxLength={80}
            onChange={e => setCustomer(e.target.value)} />
        </label>

        <label>
          Branch
          <select value={branch}
            onChange={e => setBranch(e.target.value)}>
            {branchNetwork.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </label>

        <label>
          Service
          <select value={service}
            onChange={e => setService(e.target.value)}>
            {services.map(s => (
              <option key={s.name}>{s.name}</option>
            ))}
          </select>
        </label>

        <label>
          Appointment Date
          <input type="date" min={today}
            value={date}
            onChange={e => setDate(e.target.value)} />
        </label>

        <label>
          Time Slot
          <select value={time}
            onChange={e => setTime(e.target.value)}>
            {slots.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>

      </div>

      <button className="bi-export" onClick={book}>
        <CalendarDays size={17} /> Schedule Appointment
      </button>

      {message && <p className="cx-message" role="status">{message}</p>}

      <div className="bi-table-scroll cx-table">
        <table className="bi-table">

          <thead>
            <tr>
              <th>Customer</th>
              <th>Branch</th>
              <th>Service</th>
              <th>Date & Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {appointments.map(a => (
              <tr key={a.id}>
                <td>{a.customer}</td>
                <td>{a.branch}</td>
                <td>{a.service}</td>
                <td>{a.date} {a.time}</td>
                <td>
                  <select value={a.status}
                    aria-label={`Status of ${a.id}`}
                    disabled={a.status !== 'Scheduled'}
                    onChange={e =>
                      onChange(appointments.map(item =>
                        item.id === a.id
                          ? {
                              ...item,
                              status: e.target.value as Appointment['status']
                            }
                          : item
                      ))
                    }>
                    <option>Scheduled</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}

            {appointments.length === 0 && (
              <tr>
                <td colSpan={5}>No appointments scheduled.</td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </section>
  )
}
