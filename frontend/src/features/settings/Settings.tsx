import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

import {
  Settings as SettingsIcon,
  UserRound, Palette, Bell,
  ShieldCheck, Building2, BrainCircuit,
  Database, Info, Save, Download,
  Upload, RotateCcw, LogOut, CheckCircle
} from 'lucide-react'

import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import { branchNetwork } from '../branches/branchEngine'

import { useSettings, defaults } from './settingsStore'
import type { Preferences } from './settingsStore'

import {
  validatePreferences,
  exportPreferences,
  importPreferences
} from './settingsEngine'

import './Settings.css'

const tabs = [
  { name: 'My Profile', icon: UserRound },
  { name: 'Appearance', icon: Palette },
  { name: 'Notifications', icon: Bell },
  { name: 'Security', icon: ShieldCheck },
  { name: 'Branch Configuration', icon: Building2 },
  { name: 'AI Configuration', icon: BrainCircuit },
  { name: 'Data Management', icon: Database },
  { name: 'System Information', icon: Info }
]

function Field({
  label, children
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="st-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function Toggle({
  title, description, checked, onChange
}: {
  title: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="st-toggle-row">
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        className={`st-switch ${checked ? 'enabled' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}

function Range({
  label, value, min, max, suffix = '', onChange
}: {
  label: string
  value: number
  min: number
  max: number
  suffix?: string
  onChange: (value: number) => void
}) {
  return (
    <div className="st-range">
      <div>
        <label>{label}</label>
        <strong>{value}{suffix}</strong>
      </div>

      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />

      <div className="st-range-labels">
        <span>{min}{suffix}</span>
        <span>{max}{suffix}</span>
      </div>
    </div>
  )
}

export default function Settings() {

  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const saved = useSettings(s => s.preferences)
  const update = useSettings(s => s.update)

  const [draft, setDraft] = useState<Preferences>({ ...saved })
  const [active, setActive] = useState('My Profile')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)

  const dirty = JSON.stringify(saved) !== JSON.stringify(draft)

  function change<K extends keyof Preferences>(
    key: K,
    value: Preferences[K]
  ) {
    setDraft(previous => ({
      ...previous,
      [key]: value
    }))

    setNotice('')
  }

  function save() {
    try {
      const validated = validatePreferences(draft)
      update(validated)
      setDraft(validated)
      setError(false)
      setNotice('Workspace preferences saved successfully.')
    } catch (e) {
      setError(true)
      setNotice(e instanceof Error ? e.message : 'Unable to save')
    }
  }

  async function loadBackup(file?: File) {
    if (!file) return

    try {
      const preferences = await importPreferences(file)
      setDraft(preferences)
      setError(false)
      setNotice('Backup imported. Save changes to apply it.')
    } catch (e) {
      setError(true)
      setNotice(e instanceof Error ? e.message : 'Invalid backup')
    }

    if (fileRef.current) fileRef.current.value = ''
  }

  function renderPanel() {

    switch (active) {

      case 'My Profile':
        return (
          <>
            <h2>Personal Information</h2>
            <p>Manage your local workspace profile.</p>

            <div className="st-profile">
              <div className="st-avatar">
                {draft.displayName.trim().split(/\s+/)
                  .slice(0, 2).map(n => n[0]).join('')}
              </div>

              <div>
                <h3>{draft.displayName}</h3>
                <p>{draft.department}</p>
                <span className="bi-tag">MANAGER</span>
              </div>
            </div>

            <div className="st-form-grid">
              <Field label="Display name">
                <input
                  maxLength={60}
                  value={draft.displayName}
                  onChange={e => change('displayName', e.target.value)}
                />
              </Field>

              <Field label="Account email">
                <input value={user?.email ?? ''} readOnly />
              </Field>

              <Field label="Department">
                <input
                  maxLength={100}
                  value={draft.department}
                  onChange={e => change('department', e.target.value)}
                />
              </Field>

              <Field label="Account role">
                <input value={user?.role ?? 'manager'} readOnly />
              </Field>
            </div>
          </>
        )

      case 'Appearance':
        return (
          <>
            <h2>Workspace Appearance</h2>
            <p>Personalize your banking intelligence interface.</p>

            <div className="st-theme-preview">
              <span className="bi-tag">MIDNIGHT THEME</span>
              <div className="st-preview-bars">
                <i style={{ background: draft.accent }} />
                <i style={{ background: '#a78bfa' }} />
                <i style={{ background: '#60a5fa' }} />
              </div>
              <strong>BranchIQ Intelligence</strong>
            </div>

            <h3>Accent color</h3>

            <div className="st-colors">
              {[
                '#2dd4bf', '#60a5fa', '#a78bfa',
                '#fbbf24', '#fb7185'
              ].map(color => (
                <button
                  key={color}
                  aria-label={`Accent ${color}`}
                  aria-pressed={draft.accent === color}
                  style={{ background: color }}
                  onClick={() => change('accent', color)}
                >
                  {draft.accent === color && <CheckCircle size={23} />}
                </button>
              ))}
            </div>

            <Toggle
              title="Compact mode"
              description="Reduce dashboard spacing."
              checked={draft.compactMode}
              onChange={v => change('compactMode', v)}
            />

            <Toggle
              title="Page animations"
              description="Enable animated dashboard transitions."
              checked={draft.animations}
              onChange={v => change('animations', v)}
            />
          </>
        )

      case 'Notifications':
        return (
          <>
            <h2>Operational Notifications</h2>
            <p>Choose which demo alerts appear in your workspace.</p>

            <Toggle
              title="Congestion alerts"
              description="Notify when branch capacity crosses the critical threshold."
              checked={draft.congestionAlerts}
              onChange={v => change('congestionAlerts', v)}
            />

            <Toggle
              title="Demand forecasting"
              description="Show demand forecast notifications."
              checked={draft.forecastAlerts}
              onChange={v => change('forecastAlerts', v)}
            />

            <Toggle
              title="Staffing alerts"
              description="Highlight predicted workforce shortages."
              checked={draft.staffingAlerts}
              onChange={v => change('staffingAlerts', v)}
            />

            <Toggle
              title="Customer experience"
              description="Highlight low branch satisfaction scores."
              checked={draft.customerAlerts}
              onChange={v => change('customerAlerts', v)}
            />
          </>
        )

      case 'Security':
        return (
          <>
            <h2>Account & Security</h2>
            <p>Review your current demonstration session.</p>

            <div className="st-info-row">
              <span>Account</span>
              <strong>{user?.email}</strong>
            </div>

            <div className="st-info-row">
              <span>Authentication</span>
              <strong>Frontend demo authentication</strong>
            </div>

            <div className="st-info-row">
              <span>Multi-factor authentication</span>
              <strong>Backend integration pending</strong>
            </div>

            <div className="st-info-row">
              <span>Session</span>
              <strong>{user ? 'Signed in' : 'Signed out'}</strong>
            </div>

            <div className="st-warning">
              Production authentication, password management,
              MFA and server-side authorization are not yet implemented.
            </div>

            <button className="st-danger"
              onClick={() => {
                logout()
                navigate('/login')
              }}>
              <LogOut size={18} />
              Sign out
            </button>
          </>
        )

      case 'Branch Configuration':
        return (
          <>
            <h2>Branch Operations</h2>
            <p>Configure your preferred branch and proposed operating parameters.</p>

            <div className="st-form-grid">
              <Field label="Preferred branch">
                <select value={draft.branch}
                  onChange={e => change('branch', e.target.value)}>
                  {branchNetwork.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="Planned counter capacity">
                <input type="number" min={1} max={30}
                  value={draft.counterCapacity}
                  onChange={e => change('counterCapacity', Number(e.target.value))}
                />
              </Field>

              <Field label="Opening time">
                <input type="time" value={draft.openingTime}
                  onChange={e => change('openingTime', e.target.value)}
                />
              </Field>

              <Field label="Closing time">
                <input type="time" value={draft.closingTime}
                  onChange={e => change('closingTime', e.target.value)}
                />
              </Field>
            </div>

            <div className="st-warning">
              These are saved planning preferences. Existing branch
              records and simulation counters are not modified.
            </div>
          </>
        )

      case 'AI Configuration':
        return (
          <>
            <h2>Intelligence Parameters</h2>
            <p>Configure the rule-based operational models.</p>

            <Field label="Default forecast horizon">
              <select value={draft.forecastHorizon}
                onChange={e => change('forecastHorizon', Number(e.target.value))}>
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
              </select>
            </Field>

            <Range
              label="Target staff utilization"
              value={draft.targetUtilization}
              min={60} max={95} suffix="%"
              onChange={v => change('targetUtilization', v)}
            />

            <Range
              label="Critical congestion threshold"
              value={draft.criticalThreshold}
              min={75} max={100} suffix="%"
              onChange={v => change('criticalThreshold', v)}
            />

            <Range
              label="Customers per staff per day"
              value={draft.productivity}
              min={20} max={150}
              onChange={v => change('productivity', v)}
            />

            <div className="st-warning">
              These parameters control demo staffing calculations,
              report defaults and notification thresholds.
              They do not train machine learning models.
            </div>
          </>
        )

      case 'Data Management':
        return (
          <>
            <h2>Configuration Management</h2>
            <p>Back up, restore and reset workspace preferences.</p>

            <div className="st-action-grid">
              <button onClick={() => exportPreferences(saved)}>
                <Download size={26} />
                <strong>Export Settings</strong>
                <small>Download saved JSON configuration</small>
              </button>

              <button onClick={() => fileRef.current?.click()}>
                <Upload size={26} />
                <strong>Import Settings</strong>
                <small>Restore a configuration backup</small>
              </button>

              <button onClick={() => {
                if (window.confirm('Restore default workspace preferences?')) {
                  setDraft({ ...defaults })
                  setError(false)
                  setNotice('Defaults restored. Save changes to apply.')
                }
              }}>
                <RotateCcw size={26} />
                <strong>Reset Preferences</strong>
                <small>Restore original workspace settings</small>
              </button>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={e => loadBackup(e.target.files?.[0])}
            />

            <div className="st-warning">
              Only workspace preferences are affected.
              Project files and customer datasets are not deleted.
            </div>
          </>
        )

      default:
        return (
          <>
            <h2>System Information</h2>
            <p>BranchIQ AI platform architecture and integration status.</p>

            {[
              ['Application', 'BranchIQ AI'],
              ['Version', '1.0.0 Demo'],
              ['Frontend', 'React + TypeScript + Vite'],
              ['State Management', 'Zustand'],
              ['Visualizations', 'Recharts + Three.js'],
              ['Reporting', 'PDF, Excel and CSV'],
              ['Intelligence', 'Rule-based demonstration engine'],
              ['Backend', 'Planned - FastAPI'],
              ['Database', 'Planned - PostgreSQL'],
              ['Environment', 'Synthetic demonstration data'],
              ['Settings storage', 'Browser localStorage']
            ].map(([label, value]) => (
              <div className="st-info-row" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </>
        )
    }
  }

  return (
    <div className="st-page">

      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <SettingsIcon size={17} />
            WORKSPACE CONFIGURATION
          </div>
          <h1>Settings & Preferences</h1>
          <p>Manage your BranchIQ intelligence workspace.</p>
        </div>

        <button className="bi-export"
          disabled={!dirty}
          onClick={save}>
          <Save size={18} />
          Save Changes
        </button>
      </div>

      <div className="st-layout">

        <nav className="bi-card st-nav">
          <small>CONFIGURATION</small>

          {tabs.map(tab => (
            <button
              key={tab.name}
              className={active === tab.name ? 'active' : ''}
              onClick={() => setActive(tab.name)}
            >
              <tab.icon size={19} />
              {tab.name}
            </button>
          ))}
        </nav>

        <motion.section
          key={active}
          className="bi-card st-panel"
          initial={{ opacity: draft.animations ? 0 : 1 }}
          animate={{ opacity: 1 }}
          transition={{ duration: draft.animations ? 0.25 : 0 }}
        >
          {renderPanel()}
        </motion.section>

      </div>

      <div className="bi-card st-save-bar">
        <div>
          <strong>{dirty ? 'Unsaved changes' : 'Preferences saved'}</strong>
          <p>Configuration is stored locally in this browser.</p>
        </div>

        <div className="st-save-actions">
          <button
            disabled={!dirty}
            onClick={() => {
              setDraft({ ...saved })
              setNotice('')
            }}
          >
            Discard Changes
          </button>

          <button className="bi-export"
            disabled={!dirty}
            onClick={save}>
            <Save size={17} />
            Save Preferences
          </button>
        </div>
      </div>

      {notice && (
        <div role="status"
          className={`st-notice ${error ? 'error' : ''}`}>
          {notice}
        </div>
      )}

    </div>
  )
}
