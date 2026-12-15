import { useState } from 'react'
import {
  Bell, Search, CalendarDays,
  ChevronDown, Activity
} from 'lucide-react'

import { useSettings } from '../../features/settings/settingsStore'
import { branchNetwork } from '../../features/branches/branchEngine'

import {
  workforceBranches,
  optimizeWorkforce
} from '../../features/workforce/workforceEngine'

export default function Topbar() {

  const [notifications, setNotifications] = useState(false)
  const [search, setSearch] = useState('')

  const preferences = useSettings(s => s.preferences)

  const alerts: string[] = []

  if (preferences.congestionAlerts) {
    branchNetwork
      .filter(b => b.load >= preferences.criticalThreshold)
      .forEach(b => alerts.push(
        `${b.name}: Critical capacity alert (${b.load}%).`
      ))
  }

  if (preferences.forecastAlerts) {
    alerts.push(
      `${preferences.forecastHorizon}-day demo forecast available.`
    )
  }

  if (preferences.staffingAlerts) {
    workforceBranches.forEach(b => {
      const result = optimizeWorkforce(b.demand, b.staff)

      if (result.shortage > 0) {
        alerts.push(
          `${b.name}: ${result.shortage} additional staff recommended.`
        )
      }
    })
  }

  if (preferences.customerAlerts) {
    branchNetwork.filter(b => b.satisfaction < 85)
      .forEach(b => alerts.push(
        `${b.name}: Customer satisfaction requires review.`
      ))
  }

  return (
    <div className="bi-topbar">

      <div className="bi-breadcrumb">
        Workspace <span>/</span> Intelligence Platform
      </div>

      <div className="bi-topbar-actions">

        <div className="bi-search">
          <Search size={18} />
          <input
            placeholder="Search workspace..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="bi-date">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}
        </div>

        <div className="bi-notification-wrap">

          <button
            className="bi-icon-button"
            aria-label="Notifications"
            aria-expanded={notifications}
            onClick={() => setNotifications(!notifications)}
          >
            <Bell size={20} />

            {alerts.length > 0 && (
              <span className="bi-notification-dot" />
            )}

          </button>

          {notifications && (
            <div className="bi-notification-panel"
              style={{ maxHeight: 400, overflowY: 'auto' }}>

              <h3>Notifications ({alerts.length})</h3>

              {alerts.length ? alerts.map((alert, i) => (
                <p key={i}>{alert}</p>
              )) : (
                <p>No enabled operational alerts.</p>
              )}

              <small>Calculated from synthetic branch data</small>

            </div>
          )}

        </div>

        <div className="bi-system-status">
          <Activity size={16} />
          Demo mode
          <ChevronDown size={14} />
        </div>

      </div>
    </div>
  )
}
