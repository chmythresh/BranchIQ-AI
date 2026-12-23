import { useState } from 'react'
import { motion } from 'framer-motion'

import {
  UserRound, ShieldCheck, Bell, Save,
  Download, Ticket, CalendarDays, Smartphone,
  Settings, LogOut, Sparkles
} from 'lucide-react'

import { useAuth } from '../../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../admin/store/adminStore'
import { useCustomerStore } from '../store/customerStore'

import {
  useCustomerServices,
  defaultProfile
} from '../store/customerServicesStore'

import type { CustomerProfile } from '../store/customerServicesStore'

import '../CustomerServices.css'

export default function CustomerProfilePage() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const profile = useCustomerServices(s => s.profile)
  const saveProfile = useCustomerServices(s => s.saveProfile)
  const activities = useCustomerServices(s => s.activities)

  const tokens = useCustomerStore(s => s.tokens)
  const appointments = useCustomerStore(s => s.appointments)
  const preferred = useCustomerStore(s => s.preferredBranch)
  const setPreferred = useCustomerStore(s => s.setPreferredBranch)

  const branches = useAdminStore(s => s.branches)

  const [draft, setDraft] = useState<CustomerProfile>({ ...profile })
  const [branchId, setBranchId] = useState(preferred)
  const [notice, setNotice] = useState('')

  const completed = tokens.filter(t => t.status === 'Completed').length

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(n => n[0]?.toUpperCase())
    .join('') || 'DC'

  function update<K extends keyof CustomerProfile>(
    key: K,
    value: CustomerProfile[K]
  ) {
    setDraft(p => ({ ...p, [key]: value }))
  }

  function save() {
    if (draft.name.trim().length < 2) {
      setNotice('Please enter a valid name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
      setNotice('Please enter a valid email address.')
      return
    }

    if (draft.phone && !/^\+?[\d\s-]{10,16}$/.test(draft.phone)) {
      setNotice('Please enter a valid phone number.')
      return
    }

    if (!branches.some(b => b.id === branchId && b.active)) {
      setNotice('Please select an available preferred branch.')
      return
    }

    saveProfile({ ...draft, name: draft.name.trim() })
    setPreferred(branchId)
    setNotice('Your profile preferences have been saved.')
  }

  function exportData() {
    const services = useCustomerServices.getState()

    const data = {
      exportedAt: new Date().toISOString(),
      demonstration: true,
      profile,
      preferredBranch: preferred,
      tokens,
      appointments,
      digitalActivities: activities,
      feedback: services.feedback,
      supportTickets: services.tickets
    }

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'BranchIQ-Customer-Data.json'
    link.click()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)

    setNotice('Your demonstration data export has been requested.')
  }

  const preferences = [
    { key: 'emailAlerts', label: 'Email notifications' },
    { key: 'queueAlerts', label: 'Queue status notifications' },
    { key: 'appointmentAlerts', label: 'Appointment reminders' },
    { key: 'recommendations', label: 'Smart recommendations' }
  ] as const

  return (
    <div className="cs-root">
      <motion.section
        className="cs-hero"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="cs-eyebrow">
            <Sparkles size={16} /> PERSONAL BANKING WORKSPACE
          </div>
          <h1>Make banking yours.</h1>
          <p>Manage your profile, preferences and banking activity.</p>
        </div>
        <UserRound className="cs-hero-icon" size={75} />
      </motion.section>

      <section className="cs-card cs-profile-header">
        <div className="cs-avatar">{initials}</div>
        <div className="cs-grow">
          <h2>{profile.name}</h2>
          <p>{profile.email}</p>
          <span className="cs-tag">Demo Customer Account</span>
        </div>
        <ShieldCheck color="#2dd4bf" size={32} />
      </section>

      <div className="cs-kpis">
        <div className="cs-card">
          <Ticket />
          <span>Completed Visits</span>
          <strong>{completed}</strong>
        </div>
        <div className="cs-card">
          <CalendarDays />
          <span>Total Appointments</span>
          <strong>{appointments.length}</strong>
        </div>
        <div className="cs-card">
          <Smartphone />
          <span>Digital Activities</span>
          <strong>{activities.length}</strong>
        </div>
      </div>

      {notice && <div className="cs-notice" role="status">{notice}</div>}

      <div className="cs-two-grid">
        <section className="cs-card">
          <div className="cs-eyebrow">
            <UserRound size={16} /> PERSONAL INFORMATION
          </div>
          <h2>Profile details</h2>

          <div className="cs-form">
            <label>
              Full name
              <input
                value={draft.name}
                maxLength={80}
                onChange={e => update('name', e.target.value)}
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                value={draft.email}
                onChange={e => update('email', e.target.value)}
              />
            </label>

            <label>
              Phone number (optional)
              <input
                type="tel"
                value={draft.phone}
                placeholder="Use fictional demo details"
                onChange={e => update('phone', e.target.value)}
              />
            </label>

            <label>
              City
              <input
                value={draft.city}
                maxLength={80}
                onChange={e => update('city', e.target.value)}
              />
            </label>

            <label>
              Preferred language
              <select
                value={draft.language}
                onChange={e => update('language', e.target.value)}
              >
                {['English', 'Telugu', 'Hindi', 'Tamil'].map(l =>
                  <option key={l}>{l}</option>
                )}
              </select>
            </label>

            <label>
              Preferred branch
              <select
                value={branchId}
                onChange={e => setBranchId(e.target.value)}
              >
                {branches.filter(b => b.active).map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className="cs-stack">
          <section className="cs-card">
            <div className="cs-eyebrow">
              <Bell size={16} /> NOTIFICATION PREFERENCES
            </div>
            <h2>Stay informed</h2>

            <div className="cs-stack">
              {preferences.map(p => (
                <label className="cs-toggle-row" key={p.key}>
                  <span>{p.label}</span>
                  <input
                    type="checkbox"
                    checked={draft[p.key]}
                    onChange={e => update(p.key, e.target.checked)}
                  />
                </label>
              ))}
            </div>

            <p className="cs-muted">
              These preferences are saved locally. External notification
              delivery and interface translation are not connected yet.
            </p>
          </section>

          <section className="cs-card">
            <div className="cs-eyebrow">
              <ShieldCheck size={16} /> ACCOUNT PRIVACY
            </div>
            <h2>Your data. Your control.</h2>
            <p>
              Export your demonstration profile and activity data.
              This is not connected to a real banking account.
            </p>

            <div className="cs-stack">
              <button className="cs-secondary" onClick={exportData}>
                <Download size={18} /> Export My Data
              </button>

              <button
                className="cs-secondary"
                onClick={() => {
                  if (window.confirm('Restore default profile settings? Save to apply.')) {
                    setDraft({ ...defaultProfile })
                    setNotice('Default preferences loaded. Click Save Changes.')
                  }
                }}
              >
                <Settings size={18} /> Restore Default Preferences
              </button>

              <button
                className="cs-danger"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          </section>
        </div>
      </div>

      <section className="cs-card cs-toolbar">
        <div>
          <h2>Profile preferences</h2>
          <p>Save your changes or discard unsaved edits.</p>
        </div>

        <div className="cs-actions">
          <button
            className="cs-secondary"
            onClick={() => {
              setDraft({ ...profile })
              setBranchId(preferred)
              setNotice('Unsaved changes discarded.')
            }}
          >
            Discard
          </button>

          <button className="cs-primary" onClick={save}>
            <Save size={18} /> Save Changes
          </button>
        </div>
      </section>
    </div>
  )
}
