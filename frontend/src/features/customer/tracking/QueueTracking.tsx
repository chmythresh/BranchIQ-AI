import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

import {
  Activity, Clock, Users, Ticket, Building2,
  Play, Pause, Bell, CheckCircle2, UserRound,
  Sparkles, History, ArrowRight, AlertTriangle
} from 'lucide-react'

import { useCustomerStore } from '../store/customerStore'
import { useAdminStore } from '../../admin/store/adminStore'
import { useGlobalSettings } from '../../admin/settings/globalSettingsStore'
import { displayToken } from '../tokens/tokenEngine'

import { useTrackingStore } from './trackingStore'

import {
  formatCountdown,
  customersAhead,
  trackingProgress
} from './trackingEngine'

import './QueueTracking.css'

export default function QueueTracking({
  onNavigate
}: {
  onNavigate: (page: string) => void
}) {
  const tokens = useCustomerStore(s => s.tokens)
  const branches = useAdminStore(s => s.branches)
  const config = useGlobalSettings(s => s.configuration)

  const sessions = useTrackingStore(s => s.sessions)
  const notifications = useTrackingStore(s => s.notifications)
  const speed = useTrackingStore(s => s.speed)
  const setSpeed = useTrackingStore(s => s.setSpeed)
  const initialize = useTrackingStore(s => s.initialize)
  const tick = useTrackingStore(s => s.tick)
  const clearNotifications = useTrackingStore(s => s.clearNotifications)

  const [running, setRunning] = useState(false)
  const [selectedId, setSelectedId] = useState('')

  const active = tokens.filter(t =>
    t.status === 'Waiting' || t.status === 'Serving'
  )

  const completed = tokens.filter(t => t.status === 'Completed')

  const selected = tokens.find(t => t.id === selectedId)
    ?? active[0]
    ?? completed[0]

  const session = selected ? sessions[selected.id] : undefined

  const branch = branches.find(b => b.id === selected?.branchId)

  const ahead = session && selected?.status === 'Waiting'
    ? customersAhead(session)
    : 0

  const progress = selected?.status === 'Completed'
    ? 100
    : session ? trackingProgress(session) : 0

  const countdown = selected?.status === 'Waiting'
    ? session?.waitRemaining ?? 0
    : selected?.status === 'Serving'
      ? session?.serviceRemaining ?? 0
      : 0

  const blocked = config.maintenanceMode ||
    !branch?.active ||
    branch.counters < 1

  useEffect(() => {
    initialize()
  }, [tokens, initialize])

  useEffect(() => {
    if (!running || config.maintenanceMode || active.length === 0) return

    const timer = window.setInterval(tick, 1000)

    return () => window.clearInterval(timer)
  }, [running, tick, config.maintenanceMode, active.length])

  const journey = [
    'Token generated',
    'Waiting in queue',
    'Counter assigned',
    'Service in progress',
    'Visit completed'
  ]

  const stage = selected?.status === 'Completed'
    ? 5
    : selected?.status === 'Serving'
      ? 3
      : selected?.status === 'Waiting'
        ? 1
        : 0

  return (
    <div className="qt-root">

      <motion.section
        className="qt-hero"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="qt-eyebrow">
            <Sparkles size={16} /> INTELLIGENT QUEUE TRACKING
          </div>

          <h1>Your turn. In real time.</h1>

          <p>Follow your banking visit from booking to completion.</p>
        </div>

        <div className="qt-hero-icon">
          <Activity size={65} />
        </div>
      </motion.section>

      <div className="qt-kpis">
        <div className="qt-card">
          <Ticket color="#2dd4bf" />
          <span>Waiting Tokens</span>
          <strong>{tokens.filter(t => t.status === 'Waiting').length}</strong>
        </div>

        <div className="qt-card">
          <Activity color="#60a5fa" />
          <span>Being Served</span>
          <strong>{tokens.filter(t => t.status === 'Serving').length}</strong>
        </div>

        <div className="qt-card">
          <CheckCircle2 color="#a78bfa" />
          <span>Completed Visits</span>
          <strong>{completed.length}</strong>
        </div>
      </div>

      <section className="qt-card qt-controls">
        <div>
          <div className="qt-eyebrow">
            <Activity size={16} /> SIMULATION CONTROL
          </div>

          <h2>
            {running && active.length > 0 && !config.maintenanceMode
              ? 'Simulation running'
              : 'Simulation paused'}
          </h2>

          <p className="qt-muted">
            One real second advances the queue by the selected speed.
          </p>
        </div>

        <div className="qt-control-actions">
          <select
            aria-label="Simulation speed"
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
          >
            <option value={1}>1x Real time</option>
            <option value={10}>10x Fast</option>
            <option value={30}>30x Faster</option>
            <option value={60}>60x Demo</option>
          </select>

          <button
            className="qt-primary"
            disabled={!active.length || config.maintenanceMode}
            onClick={() => setRunning(v => !v)}
          >
            {running ? <Pause size={18} /> : <Play size={18} />}
            {running ? 'Pause' : 'Start Simulation'}
          </button>
        </div>
      </section>

      {!selected ? (
        <section className="qt-card qt-empty">
          <Ticket size={55} />
          <h2>No digital tokens available</h2>
          <p>Book a token to start tracking your banking visit.</p>

          <button
            className="qt-primary"
            onClick={() => onNavigate('Book Token')}
          >
            Book a Digital Token <ArrowRight size={18} />
          </button>
        </section>
      ) : (
        <>
          <section className="qt-card">
            <div className="qt-eyebrow">
              <Ticket size={16} /> SELECT DIGITAL TOKEN
            </div>

            <select
              className="qt-token-select"
              aria-label="Select token"
              value={selected.id}
              onChange={e => setSelectedId(e.target.value)}
            >
              {tokens.map(t => (
                <option key={t.id} value={t.id}>
                  {displayToken(t.id)} - {t.service} - {t.status}
                </option>
              ))}
            </select>
          </section>

          {blocked && selected.status === 'Waiting' && (
            <div className="qt-warning">
              <AlertTriangle size={20} />
              Tracking is unavailable for this branch or during maintenance.
            </div>
          )}

          <div className="qt-grid">

            <section className="qt-card">
              <div className="qt-card-heading">
                <div className="qt-eyebrow">
                  <Activity size={16} /> YOUR QUEUE STATUS
                </div>

                <span className={`qt-status ${selected.status.toLowerCase()}`}>
                  {selected.status}
                </span>
              </div>

              <div className="qt-countdown">
                {selected.status === 'Completed'
                  ? <CheckCircle2 size={45} />
                  : <Clock size={35} />}

                <span>
                  {selected.status === 'Serving'
                    ? 'SERVICE TIME REMAINING'
                    : selected.status === 'Completed'
                      ? 'VISIT COMPLETED'
                      : selected.status === 'Cancelled'
                        ? 'TOKEN CANCELLED'
                        : 'ESTIMATED WAITING TIME'}
                </span>

                <strong>
                  {selected.status === 'Completed'
                    ? 'Done'
                    : selected.status === 'Cancelled'
                      ? '--:--'
                      : formatCountdown(countdown)}
                </strong>

                <p>{branch?.name ?? selected.branchId}</p>
                <small>{selected.service}</small>
              </div>

              <div className="qt-metrics">
                <div>
                  <Users size={20} />
                  <strong>{ahead}</strong>
                  <span>Estimated ahead</span>
                </div>

                <div>
                  <Ticket size={20} />
                  <strong>
                    {selected.status === 'Waiting' ? ahead + 1 : '-'}
                  </strong>
                  <span>Estimated position</span>
                </div>

                <div>
                  <Building2 size={20} />
                  <strong>{branch?.counters ?? 0}</strong>
                  <span>Branch counters</span>
                </div>
              </div>

              {selected.status === 'Waiting' && (
                <div className="qt-people">
                  {Array.from(
                    { length: Math.min(ahead, 7) },
                    (_, i) => (
                      <motion.div
                        layout
                        key={i}
                        className="qt-person"
                      >
                        <UserRound size={23} />
                        <span>#{i + 1}</span>
                      </motion.div>
                    )
                  )}

                  {ahead > 7 && <span>+{ahead - 7}</span>}

                  <motion.div layout className="qt-person qt-you">
                    <UserRound size={25} />
                    <span>YOU</span>
                  </motion.div>
                </div>
              )}

              {selected.status === 'Serving' && (
                <motion.div
                  className="qt-counter"
                  initial={{ scale: .95 }}
                  animate={{ scale: 1 }}
                >
                  <Building2 size={35} />
                  <div>
                    <span>YOUR ASSIGNED COUNTER</span>
                    <strong>Counter {session?.counter ?? '-'}</strong>
                  </div>
                </motion.div>
              )}

              <div className="qt-progress-heading">
                <span>Estimated visit progress</span>
                <strong>{progress}%</strong>
              </div>

              <div className="qt-progress">
                <motion.div animate={{ width: `${progress}%` }} />
              </div>
            </section>

            <section className="qt-card">
              <div className="qt-eyebrow">
                <Sparkles size={16} /> SERVICE JOURNEY
              </div>

              <h2>Your banking experience</h2>

              <div className="qt-timeline">
                {journey.map((item, i) => (
                  <div
                    key={item}
                    className={`qt-stage ${
                      selected.status === 'Cancelled'
                        ? ''
                        : i < stage
                          ? 'done'
                          : i === stage
                            ? 'current'
                            : ''
                    }`}
                  >
                    <div className="qt-stage-icon">
                      {i < stage
                        ? <CheckCircle2 size={21} />
                        : <span>{i + 1}</span>}
                    </div>

                    <div>
                      <strong>{item}</strong>
                      <span>
                        {selected.status === 'Cancelled'
                          ? 'Cancelled visit'
                          : i < stage
                            ? 'Completed'
                            : i === stage
                              ? 'In progress'
                              : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="qt-reference">
                <span>Digital token reference</span>
                <strong>{displayToken(selected.id)}</strong>
              </div>
            </section>

          </div>
        </>
      )}

      <section className="qt-card">
        <div className="qt-card-heading">
          <div>
            <div className="qt-eyebrow">
              <Bell size={16} /> QUEUE NOTIFICATIONS
            </div>
            <h2>Latest updates</h2>
          </div>

          <button
            className="qt-secondary"
            onClick={clearNotifications}
          >
            Clear
          </button>
        </div>

        {!notifications.length ? (
          <p className="qt-muted">No queue notifications yet.</p>
        ) : (
          <div className="qt-notifications">
            {notifications.map(n => (
              <div key={n.id} className="qt-notification">
                <Bell size={20} />

                <div>
                  <strong>{n.message}</strong>
                  <span>
                    {displayToken(n.tokenId)} - {
                      new Date(n.timestamp).toLocaleTimeString('en-IN')
                    }
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="qt-card">
        <div className="qt-eyebrow">
          <History size={16} /> COMPLETED VISITS
        </div>

        <h2>Visit history</h2>

        {!completed.length ? (
          <p className="qt-muted">Completed banking visits will appear here.</p>
        ) : (
          <div className="qt-history">
            {completed.map(t => (
              <div key={t.id} className="qt-history-row">
                <CheckCircle2 color="#2dd4bf" />

                <div>
                  <strong>{t.service}</strong>
                  <span>
                    {branches.find(b => b.id === t.branchId)?.name ?? t.branchId}
                    {' - '}{displayToken(t.id)}
                  </span>
                </div>

                <span className="qt-status completed">Completed</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="qt-muted">
        BranchIQ AI - Local queue simulation. Countdown, queue positions
        and counter assignments are demonstration estimates, not live bank data.
        Simulation pauses when you leave this page.
      </p>

    </div>
  )
}
