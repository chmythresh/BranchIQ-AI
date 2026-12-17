import { useRef, useState } from 'react'

import {
  Settings, Building2, SlidersHorizontal,
  BrainCircuit, ShieldCheck, Bell,
  ToggleRight, Database, Wrench,
  Save, RotateCcw, Download, Upload,
  CheckCircle, AlertTriangle, Clock,
  Layers, X
} from 'lucide-react'

import { toast, Toaster } from 'sonner'
import KPICard from '../../../components/dashboard/KPICard'

import { useGlobalSettings } from './globalSettingsStore'

import {
  globalDefaults,
  validateConfig,
  exportConfig
} from './globalSettingsEngine'

import type { GlobalConfig } from './globalSettingsEngine'

import './GlobalSettings.css'

const tabs = [
  { name: 'Organization', icon: Building2 },
  { name: 'Operational Policies', icon: SlidersHorizontal },
  { name: 'AI Configuration', icon: BrainCircuit },
  { name: 'Security Policies', icon: ShieldCheck },
  { name: 'Notifications', icon: Bell },
  { name: 'Feature Flags', icon: ToggleRight },
  { name: 'Backup & Restore', icon: Database },
  { name: 'Maintenance', icon: Wrench }
]

export default function GlobalSettings() {
  const configuration = useGlobalSettings(s => s.configuration)
  const updatedAt = useGlobalSettings(s => s.updatedAt)
  const save = useGlobalSettings(s => s.save)

  const [draft, setDraft] = useState<GlobalConfig>({
    ...configuration
  })

  const [active, setActive] = useState('Organization')
  const [confirmReset, setConfirmReset] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)

  const dirty = JSON.stringify(draft)
    !== JSON.stringify(configuration)

  const featureKeys = [
    'forecastingEnabled',
    'workforceEnabled',
    'digitalTwinEnabled',
    'copilotEnabled',
    'customerPortalEnabled',
    'reportsEnabled'
  ] as const

  const enabledFeatures = featureKeys.filter(
    key => configuration[key]
  ).length

  function update<K extends keyof GlobalConfig>(
    key: K,
    value: GlobalConfig[K]
  ) {
    setDraft(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function handleSave() {
    try {
      save(validateConfig(draft))
      toast.success('Global configuration saved')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to save configuration'
      )
    }
  }

  function handleReset() {
    setDraft({ ...globalDefaults })
    setConfirmReset(false)
    toast.info('Defaults loaded. Save to apply changes.')
  }

  async function importFile(file?: File) {
    if (!file) return

    try {
      if (file.size > 1024 * 1024) {
        throw new Error('Configuration file exceeds 1 MB')
      }

      const parsed = JSON.parse(await file.text())

      if (parsed.version !== 1) {
        throw new Error('Unsupported configuration version')
      }

      const imported = validateConfig(parsed.configuration)

      setDraft(imported)
      toast.success('Configuration loaded. Review and save.')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Invalid configuration file'
      )
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function textField(
    label: string,
    key: keyof GlobalConfig,
    type = 'text'
  ) {
    return (
      <label className="gs-field">
        <span>{label}</span>
        <input
          type={type}
          value={String(draft[key])}
          onChange={event =>
            update(key, event.target.value)
          }
        />
      </label>
    )
  }

  function numberField(
    label: string,
    key: keyof GlobalConfig,
    min: number,
    max: number
  ) {
    return (
      <label className="gs-field">
        <span>{label}</span>
        <input
          type="number"
          min={min}
          max={max}
          value={Number.isNaN(Number(draft[key]))
            ? ''
            : Number(draft[key])}
          onChange={event =>
            update(key, event.target.valueAsNumber)
          }
        />
        <small>Allowed range: {min} - {max}</small>
      </label>
    )
  }

  function toggle(
    label: string,
    description: string,
    key: keyof GlobalConfig
  ) {
    return (
      <div className="gs-toggle-row">
        <div>
          <strong>{label}</strong>
          <p>{description}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-label={label}
          aria-checked={Boolean(draft[key])}
          className={`gs-switch ${draft[key] ? 'enabled' : ''}`}
          onClick={() => update(key, !draft[key])}
        >
          <span />
        </button>
      </div>
    )
  }

  const metrics = [
    {
      title: 'Configuration Categories',
      value: '8',
      change: 'Centralized policy groups',
      icon: Settings,
      color: '#2dd4bf'
    },
    {
      title: 'Enabled Feature Flags',
      value: `${enabledFeatures}/6`,
      change: 'Saved feature preferences',
      icon: Layers,
      color: '#60a5fa'
    },
    {
      title: 'Maintenance Preference',
      value: configuration.maintenanceMode ? 'Enabled' : 'Disabled',
      change: 'Configured platform preference',
      icon: Wrench,
      color: '#a78bfa'
    },
    {
      title: 'Configuration Status',
      value: dirty ? 'Unsaved' : 'Saved',
      change: 'Local workspace configuration',
      icon: CheckCircle,
      color: dirty ? '#fbbf24' : '#34d399'
    }
  ]

  return (
    <div className="gs-page">

      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <Settings size={16} />
            ENTERPRISE PLATFORM CONFIGURATION
          </div>

          <h1>Global Settings</h1>

          <p>
            Manage organization-wide policies,
            intelligence parameters and platform preferences.
          </p>
        </div>

        <div className="gs-actions">
          <button className="bm-secondary"
            onClick={() => setConfirmReset(true)}>
            <RotateCcw size={17} /> Reset Defaults
          </button>

          <button className="bm-primary"
            disabled={!dirty}
            onClick={handleSave}>
            <Save size={17} /> Save Configuration
          </button>
        </div>
      </div>

      <div className="gs-banner">
        <div className="gs-banner-icon">
          <Settings size={38} />
        </div>

        <div>
          <small>BRANCHIQ ENTERPRISE CONTROL</small>
          <h2>Platform Configuration Center</h2>
          <p>
            Centralized configuration for the banking
            intelligence ecosystem.
          </p>
        </div>

        <span className="gs-status">
          <CheckCircle size={17} />
          Local Configuration
        </span>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title}
            {...metric} index={index} />
        ))}
      </div>

      <div className="gs-notice">
        <ShieldCheck size={20} />
        <p>
          Global policies are saved locally for demonstration.
          Security enforcement, maintenance restrictions,
          feature access and organization-wide synchronization
          require backend integration.
        </p>
      </div>

      <div className="gs-layout">

        <nav className="gs-navigation">
          {tabs.map(tab => (
            <button
              key={tab.name}
              className={active === tab.name ? 'selected' : ''}
              onClick={() => setActive(tab.name)}
            >
              <tab.icon size={19} />
              {tab.name}
            </button>
          ))}
        </nav>

        <section className="bi-card gs-content">

          {active === 'Organization' && (
            <>
              <h2>Organization Profile</h2>
              <p className="gs-description">
                Configure banking organization information.
              </p>

              <div className="gs-fields">
                {textField('Organization Name', 'organizationName')}
                {textField('Organization Code', 'organizationCode')}
                {textField('Country', 'country')}
                {textField('Timezone', 'timezone')}
                {textField('Default Currency', 'currency')}
                {textField('Support Email', 'supportEmail', 'email')}
              </div>
            </>
          )}

          {active === 'Operational Policies' && (
            <>
              <h2>Operational Policies</h2>
              <p className="gs-description">
                Configure network operating policy preferences.
              </p>

              <div className="gs-fields">
                {textField('Branch Opening Time', 'openingTime', 'time')}
                {textField('Branch Closing Time', 'closingTime', 'time')}
                {numberField('Maximum Wait (minutes)', 'maximumWait', 1, 180)}
                {numberField('Critical Load (%)', 'criticalThreshold', 50, 100)}
                {numberField('Default Counter Capacity', 'counterCapacity', 1, 100)}
              </div>
            </>
          )}

          {active === 'AI Configuration' && (
            <>
              <h2>AI Intelligence Configuration</h2>
              <p className="gs-description">
                Define proposed global forecasting and optimization defaults.
              </p>

              <div className="gs-fields">
                {numberField('Forecast Horizon (days)', 'forecastHorizon', 7, 90)}
                {numberField('Target Utilization (%)', 'targetUtilization', 50, 95)}
                {numberField('Daily Visits per Counter', 'productivity', 1, 500)}
                {numberField('Confidence Level (%)', 'confidenceLevel', 80, 99)}
              </div>

              {toggle(
                'Automatic Recommendations',
                'Preference for AI-generated operational recommendations.',
                'autoRecommendations'
              )}
            </>
          )}

          {active === 'Security Policies' && (
            <>
              <h2>Security & Access Policies</h2>
              <p className="gs-description">
                Configure proposed enterprise security requirements.
              </p>

              <div className="gs-fields">
                {numberField('Session Timeout (minutes)', 'sessionTimeout', 5, 480)}
                {numberField('Minimum Password Length', 'passwordLength', 8, 64)}
              </div>

              {toggle(
                'Multi-Factor Authentication',
                'Require additional authentication verification when integrated.',
                'requireMFA'
              )}

              {toggle(
                'Role-Based Access Control',
                'Proposed backend authorization policy.',
                'enforceRBAC'
              )}

              <div className="gs-warning">
                <AlertTriangle size={20} />
                These settings do not modify current demo authentication.
              </div>
            </>
          )}

          {active === 'Notifications' && (
            <>
              <h2>Global Notification Preferences</h2>
              <p className="gs-description">
                Configure intended organization-wide alert categories.
              </p>

              {toggle('Congestion Alerts', 'Branch capacity and queue warnings.', 'congestionAlerts')}
              {toggle('Staffing Alerts', 'Workforce shortages and staffing recommendations.', 'staffingAlerts')}
              {toggle('ML Model Alerts', 'Model evaluation and registry events.', 'modelAlerts')}
              {toggle('System Alerts', 'Infrastructure and service health events.', 'systemAlerts')}
              {toggle('Customer Alerts', 'Customer experience and satisfaction events.', 'customerAlerts')}
            </>
          )}

          {active === 'Feature Flags' && (
            <>
              <h2>Platform Feature Flags</h2>
              <p className="gs-description">
                Configure intended module availability.
                Current navigation remains unchanged.
              </p>

              {toggle('Demand Forecasting', 'Demand prediction and capacity intelligence.', 'forecastingEnabled')}
              {toggle('Workforce Optimizer', 'Staffing and resource planning.', 'workforceEnabled')}
              {toggle('3D Digital Twin', 'Interactive branch simulation.', 'digitalTwinEnabled')}
              {toggle('AI Copilot', 'Intelligent operational assistance.', 'copilotEnabled')}
              {toggle('Customer Portal', 'Customer self-service workspace.', 'customerPortalEnabled')}
              {toggle('Reports & Analytics', 'Enterprise reporting capabilities.', 'reportsEnabled')}
            </>
          )}

          {active === 'Backup & Restore' && (
            <>
              <h2>Configuration Backup & Restore</h2>
              <p className="gs-description">
                Export saved configuration or import a compatible backup.
              </p>

              <div className="gs-backup-grid">
                <div className="gs-backup-card">
                  <Download size={32} />
                  <h3>Export Configuration</h3>
                  <p>Download saved global preferences as JSON.</p>

                  <button className="bm-primary"
                    onClick={() => exportConfig(configuration)}>
                    <Download size={17} /> Export JSON
                  </button>
                </div>

                <div className="gs-backup-card">
                  <Upload size={32} />
                  <h3>Restore Configuration</h3>
                  <p>Import, validate and review a JSON backup.</p>

                  <button className="bm-secondary"
                    onClick={() => fileRef.current?.click()}>
                    <Upload size={17} /> Import JSON
                  </button>

                  <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    onChange={event =>
                      void importFile(event.target.files?.[0])
                    }
                  />
                </div>
              </div>

              <div className="gs-notice">
                <Database size={19} />
                Configuration backups do not contain customer records,
                employee data, credentials or audit history.
              </div>
            </>
          )}

          {active === 'Maintenance' && (
            <>
              <h2>Maintenance & Governance</h2>
              <p className="gs-description">
                Configure maintenance and data retention preferences.
              </p>

              {toggle(
                'Maintenance Mode',
                'Save a maintenance preference for future server enforcement.',
                'maintenanceMode'
              )}

              <label className="gs-field">
                <span>Maintenance Message</span>
                <textarea
                  rows={4}
                  value={draft.maintenanceMessage}
                  onChange={event =>
                    update('maintenanceMessage', event.target.value)
                  }
                />
              </label>

              <div className="gs-fields">
                {numberField('Audit Retention (days)', 'auditRetention', 30, 3650)}
              </div>

              <div className="gs-warning">
                <AlertTriangle size={20} />
                Maintenance mode does not currently block access.
                Retention settings do not delete existing audit records.
              </div>
            </>
          )}

          <div className="gs-save-bar">
            <div>
              <Clock size={16} />

              {updatedAt
                ? `Last saved: ${new Date(updatedAt).toLocaleString('en-IN')}`
                : 'Default configuration'}
            </div>

            <div className="gs-actions">
              <button className="bm-secondary"
                disabled={!dirty}
                onClick={() => setDraft({ ...configuration })}>
                Discard Changes
              </button>

              <button className="bm-primary"
                disabled={!dirty}
                onClick={handleSave}>
                <Save size={16} /> Save Changes
              </button>
            </div>
          </div>

        </section>
      </div>

      {confirmReset && (
        <div className="gs-overlay">
          <section className="gs-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Reset configuration"
            onKeyDown={event => {
              if (event.key === 'Escape') setConfirmReset(false)
            }}>

            <div className="gs-modal-header">
              <AlertTriangle size={30} color="#fbbf24" />

              <button className="bm-secondary"
                autoFocus
                aria-label="Close"
                onClick={() => setConfirmReset(false)}>
                <X size={18} />
              </button>
            </div>

            <h2>Restore Default Configuration?</h2>

            <p>
              This will replace the current draft with default settings.
              Saved settings will change only after you click Save.
              Existing banking records will not be deleted.
            </p>

            <div className="gs-actions">
              <button className="bm-secondary"
                onClick={() => setConfirmReset(false)}>
                Cancel
              </button>

              <button className="bm-primary"
                onClick={handleReset}>
                Restore Defaults
              </button>
            </div>
          </section>
        </div>
      )}

      <div className="gs-footer">
        <ShieldCheck size={17} />
        BranchIQ AI Enterprise Configuration
        | Local demonstration environment
      </div>

    </div>
  )
}
