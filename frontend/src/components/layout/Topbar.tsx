import { useState } from 'react'
import {
  Bell, Search, CalendarDays,
  ChevronDown, Activity
} from 'lucide-react'

export default function Topbar() {
  const [notifications, setNotifications] = useState(false)
  const [search, setSearch] = useState('')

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
            onClick={() => setNotifications(!notifications)}
          >
            <Bell size={20} />
            <span className="bi-notification-dot" />
          </button>

          {notifications && (
            <div className="bi-notification-panel">
              <h3>Notifications</h3>
              <p>Hyderabad Main: High capacity alert.</p>
              <p>Weekly demo forecast available.</p>
              <small>Simulated notifications</small>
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
