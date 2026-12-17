import { useState, useMemo } from 'react'

import {
  FileText, Activity, Layers, ShieldCheck,
  Download, Search, Clock, ChevronRight,
  ChevronLeft, X, Copy, Filter, History
} from 'lucide-react'

import {
  ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell
} from 'recharts'

import { toast, Toaster } from 'sonner'

import KPICard from '../../../components/dashboard/KPICard'
import { useAdminStore } from '../store/adminStore'
import type { AuditRecord } from '../store/adminStore'

import {
  getAuditModule,
  formatAction,
  getAuditColor,
  filterAuditLogs,
  getModuleDistribution,
  getActivityTrend,
  exportAuditCSV,
  exportAuditJSON
} from './auditEngine'

import './AuditLogs.css'

const PAGE_SIZE = 10

const colors = [
  '#2dd4bf',
  '#60a5fa',
  '#a78bfa',
  '#fbbf24',
  '#34d399',
  '#fb7185'
]

export default function AuditLogs() {
  const records = useAdminStore(state => state.auditLogs)

  const [search, setSearch] = useState('')
  const [module, setModule] = useState('All Modules')
  const [period, setPeriod] = useState('All Dates')
  const [page, setPage] = useState(1)

  const [selected, setSelected] =
    useState<AuditRecord | null>(null)

  const filtered = useMemo(
    () => filterAuditLogs(records, search, module, period),
    [records, search, module, period]
  )

  const distribution = getModuleDistribution(records)
  const trend = getActivityTrend(records)

  const today = filterAuditLogs(
    records, '', 'All Modules', 'Today'
  ).length

  const changes = records.filter(record =>
    /CREATE|ADD|UPDATE|DELETE|REMOVE|ACTIVATE|SUSPEND|TRAIN|GENERATE|UPLOAD|TRANSFER/i
      .test(record.action)
  ).length

  const totalPages = Math.max(
    1, Math.ceil(filtered.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const metrics = [
    {
      title: 'Total Audit Events',
      value: String(records.length),
      change: 'Recorded workspace operations',
      icon: FileText,
      color: '#2dd4bf'
    },
    {
      title: "Today's Activity",
      value: String(today),
      change: 'Events recorded today',
      icon: Activity,
      color: '#60a5fa'
    },
    {
      title: 'Tracked Modules',
      value: String(distribution.length),
      change: 'Modules with recorded activity',
      icon: Layers,
      color: '#a78bfa'
    },
    {
      title: 'Recorded Changes',
      value: String(changes),
      change: 'Identified change operations',
      icon: ShieldCheck,
      color: '#fbbf24'
    }
  ]

  const tooltipStyle = {
    background: '#111827',
    border: '1px solid #334155',
    borderRadius: 10
  }

  function resetFilters() {
    setSearch('')
    setModule('All Modules')
    setPeriod('All Dates')
    setPage(1)
  }

  async function copyEvent() {
    if (!selected) return

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(selected, null, 2)
      )
      toast.success('Event details copied')
    } catch {
      toast.error('Clipboard unavailable')
    }
  }

  return (
    <div className="al-page">

      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <ShieldCheck size={16} />
            ENTERPRISE GOVERNANCE & ACTIVITY INTELLIGENCE
          </div>

          <h1>Audit Logs</h1>

          <p>
            Monitor administrative operations,
            platform activity and recorded changes.
          </p>
        </div>

        <div className="al-actions">
          <button className="bm-secondary"
            onClick={() => exportAuditJSON(filtered)}>
            <Download size={17} /> Export JSON
          </button>

          <button className="bm-primary"
            onClick={() => exportAuditCSV(filtered)}>
            <Download size={17} /> Export CSV
          </button>
        </div>
      </div>

      <div className="al-banner">
        <div className="al-banner-icon">
          <ShieldCheck size={36} />
        </div>

        <div>
          <small>BRANCHIQ ENTERPRISE GOVERNANCE</small>
          <h2>Administrative Activity Intelligence</h2>
          <p>
            Explore recorded operations across the
            banking network from one centralized workspace.
          </p>
        </div>

        <span className="al-local-status">
          <span /> Local Audit History
        </span>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title}
            {...metric} index={index} />
        ))}
      </div>

      <div className="al-notice">
        <ShieldCheck size={19} />

        <p>
          Demonstration audit records are stored in the browser.
          Authenticated actor tracking and tamper-resistant
          server-side storage are pending backend integration.
        </p>
      </div>

      <div className="al-grid">

        <section className="bi-card">
          <h3>Activity Distribution</h3>

          <p className="al-muted">
            Recorded operations across administrative modules
          </p>

          {distribution.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={distribution}
                layout="vertical"
                margin={{ left: 10, right: 20 }}>

                <CartesianGrid stroke="#263244"
                  strokeDasharray="3 3" horizontal={false} />

                <XAxis type="number" allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }} />

                <YAxis type="category" dataKey="module"
                  width={90}
                  tick={{ fill: '#94a3b8', fontSize: 11 }} />

                <Tooltip contentStyle={tooltipStyle} />

                <Bar dataKey="events"
                  name="Audit events"
                  radius={[0, 6, 6, 0]}>

                  {distribution.map((entry, index) => (
                    <Cell key={entry.module}
                      fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="al-empty">
              <Activity size={35} />
              <p>No recorded activity yet.</p>
            </div>
          )}
        </section>

        <section className="bi-card">
          <h3>Seven-Day Activity Trend</h3>

          <p className="al-muted">
            Daily administrative event volume
          </p>

          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trend}>

              <defs>
                <linearGradient id="auditTrend"
                  x1="0" y1="0" x2="0" y2="1">

                  <stop offset="0%"
                    stopColor="#2dd4bf" stopOpacity={0.4} />

                  <stop offset="100%"
                    stopColor="#2dd4bf" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#263244"
                strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="date"
                tick={{ fill: '#94a3b8', fontSize: 11 }} />

              <YAxis allowDecimals={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }} />

              <Tooltip contentStyle={tooltipStyle} />

              <Area type="monotone" dataKey="events"
                stroke="#2dd4bf" strokeWidth={2.5}
                fill="url(#auditTrend)" />
            </AreaChart>
          </ResponsiveContainer>
        </section>
      </div>

      <section className="bi-card">

        <div className="al-section-heading">
          <div>
            <h3>Enterprise Activity Timeline</h3>

            <p className="al-muted">
              Showing {filtered.length} of {records.length} events
            </p>
          </div>

          <History size={24} color="#2dd4bf" />
        </div>

        <div className="al-filters">

          <div className="al-search">
            <Search size={18} />

            <input
              placeholder="Search audit events..."
              aria-label="Search audit events"
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPage(1)
              }}
            />
          </div>

          <select value={module}
            aria-label="Filter module"
            onChange={event => {
              setModule(event.target.value)
              setPage(1)
            }}>

            {[
              'All Modules', 'Branches', 'Employees',
              'Users', 'Datasets', 'ML Models',
              'Settings', 'System', 'Other'
            ].map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select value={period}
            aria-label="Filter date"
            onChange={event => {
              setPeriod(event.target.value)
              setPage(1)
            }}>

            {[
              'All Dates', 'Today',
              'Last 7 Days', 'Last 30 Days'
            ].map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <button className="bm-secondary"
            onClick={resetFilters}>
            <Filter size={16} /> Reset
          </button>
        </div>

        <div className="al-timeline">

          {!visible.length && (
            <div className="al-empty">
              <FileText size={45} />
              <h3>No matching audit events</h3>
              <p>
                Perform an administrative operation
                or adjust your filters.
              </p>
            </div>
          )}

          {visible.map(record => {
            const color = getAuditColor(record.action)

            return (
              <button
                key={record.id}
                className="al-event"
                onClick={() => setSelected(record)}
              >

                <div className="al-event-icon"
                  style={{
                    color,
                    background: color + '15'
                  }}>
                  <Activity size={22} />
                </div>

                <div className="al-event-content">
                  <strong>{formatAction(record.action)}</strong>
                  <p>{record.description}</p>

                  <span className="al-module-tag">
                    {getAuditModule(record.action)}
                  </span>
                </div>

                <div className="al-event-time">
                  <Clock size={14} />

                  <span>
                    {new Date(record.timestamp)
                      .toLocaleString('en-IN')}
                  </span>
                </div>

                <ChevronRight size={18} />
              </button>
            )
          })}
        </div>

        <div className="al-pagination">
          <span>
            Page {currentPage} of {totalPages}
          </span>

          <div>
            <button className="bm-secondary"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}>
              <ChevronLeft size={17} /> Previous
            </button>

            <button className="bm-secondary"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}>
              Next <ChevronRight size={17} />
            </button>
          </div>
        </div>

      </section>

      {selected && (
        <div className="al-overlay"
          onClick={() => setSelected(null)}>

          <section className="al-inspector"
            role="dialog"
            aria-modal="true"
            aria-label="Audit event details"
            onClick={event => event.stopPropagation()}
            onKeyDown={event => {
              if (event.key === 'Escape') setSelected(null)
            }}>

            <div className="al-inspector-header">
              <div>
                <div className="bi-eyebrow">
                  EVENT INTELLIGENCE
                </div>
                <h2>Audit Event Details</h2>
              </div>

              <button className="bm-secondary"
                autoFocus
                aria-label="Close event details"
                onClick={() => setSelected(null)}>
                <X size={20} />
              </button>
            </div>

            {[
              ['Event ID', selected.id],
              ['Action', selected.action],
              ['Module', getAuditModule(selected.action)],
              ['Description', selected.description],
              ['Local Time', new Date(selected.timestamp)
                .toLocaleString('en-IN')],
              ['UTC Timestamp', selected.timestamp],
              ['Source', 'Local administrative workspace'],
              ['Actor Identity', 'Not recorded'],
              ['Storage', 'Browser persistence']
            ].map(([label, value]) => (
              <div className="al-detail" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}

            <div className="al-inspector-actions">
              <button className="bm-primary"
                onClick={() => void copyEvent()}>
                <Copy size={17} /> Copy Event Details
              </button>
            </div>

          </section>
        </div>
      )}

      <div className="al-footer">
        <ShieldCheck size={17} />
        BranchIQ AI Enterprise Governance
        | Local demonstration audit history
      </div>

    </div>
  )
}
