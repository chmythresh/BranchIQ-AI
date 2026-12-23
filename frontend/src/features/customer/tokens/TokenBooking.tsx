import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Ticket, Clock, Building2, Users, Sparkles,
  CheckCircle2, Download, Activity, AlertTriangle,
  History, XCircle, ArrowRight
} from 'lucide-react'

import { useAdminStore } from '../../admin/store/adminStore'
import { useGlobalSettings } from '../../admin/settings/globalSettingsStore'
import { useCustomerStore } from '../store/customerStore'

import {
  services,
  estimateToken,
  findAlternatives,
  createDigitalToken,
  displayToken
} from './tokenEngine'

import { downloadTokenReceipt } from './tokenReceipt'
import './TokenBooking.css'

export default function TokenBooking({
  onNavigate
}: {
  onNavigate: (page: string) => void
}) {
  const branches = useAdminStore(s => s.branches)
  const config = useGlobalSettings(s => s.configuration)

  const tokens = useCustomerStore(s => s.tokens)
  const preferred = useCustomerStore(s => s.preferredBranch)
  const setPreferred = useCustomerStore(s => s.setPreferredBranch)
  const addToken = useCustomerStore(s => s.addToken)
  const cancelToken = useCustomerStore(s => s.cancelToken)

  const available = branches.filter(b => b.active && b.counters > 0)

  const [branchId, setBranchId] = useState(preferred)
  const [service, setService] = useState(services[0].name)
  const [createdId, setCreatedId] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('All')

  const branch = available.find(b => b.id === branchId)
    ?? available[0]

  const estimate = branch
    ? estimateToken(branch, service, tokens)
    : null

  const alternatives = branch
    ? findAlternatives(available, branch, service, tokens)
    : []

  const created = tokens.find(t => t.id === createdId)

  const active = tokens.filter(t =>
    t.status === 'Waiting' || t.status === 'Serving'
  )

  const history = tokens.filter(t =>
    filter === 'All' || t.status === filter
  )

  const duplicate = tokens.some(t =>
    t.branchId === branch?.id &&
    t.service === service &&
    (t.status === 'Waiting' || t.status === 'Serving')
  )

  function branchName(id: string) {
    return branches.find(b => b.id === id)?.name ?? id
  }

  function bookToken() {
    if (!branch || duplicate || config.maintenanceMode) return

    const token = createDigitalToken(branch, service, tokens)

    if (!addToken(token)) {
      setMessage('An active token already exists for this service.')
      return
    }

    setPreferred(branch.id)
    setCreatedId(token.id)
    setMessage('Your digital token has been generated successfully.')
  }

  async function receipt(id: string) {
    const token = tokens.find(t => t.id === id)

    if (!token) return

    try {
      await downloadTokenReceipt(token, branchName(token.branchId))
    } catch {
      setMessage('Receipt download failed. Please try again.')
    }
  }

  function cancel(id: string) {
    if (!window.confirm('Cancel this digital token?')) return

    cancelToken(id)
    setMessage('Your token has been cancelled.')
  }

  return (
    <div className="tb-root">

      <motion.section
        className="tb-hero"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="tb-eyebrow">
            <Sparkles size={16} /> INTELLIGENT DIGITAL BANKING
          </div>
          <h1>Smart Token Booking</h1>
          <p>Plan your visit. Reduce waiting. Bank smarter.</p>
        </div>
        <div className="tb-hero-icon">
          <Ticket size={65} />
        </div>
      </motion.section>

      <div className="tb-kpis">
        <div className="tb-card">
          <Ticket color="#2dd4bf" />
          <span>Active Tokens</span>
          <strong>{active.length}</strong>
        </div>

        <div className="tb-card">
          <CheckCircle2 color="#60a5fa" />
          <span>Completed Visits</span>
          <strong>
            {tokens.filter(t => t.status === 'Completed').length}
          </strong>
        </div>

        <div className="tb-card">
          <History color="#a78bfa" />
          <span>Total Bookings</span>
          <strong>{tokens.length}</strong>
        </div>
      </div>

      {message && (
        <div className="tb-message" role="status">
          {message}
        </div>
      )}

      {config.maintenanceMode && (
        <div className="tb-warning">
          <AlertTriangle size={20} />
          {config.maintenanceMessage}
        </div>
      )}

      <div className="tb-grid">

        <section className="tb-card">
          <div className="tb-eyebrow">
            <Building2 size={16} /> BOOK YOUR VISIT
          </div>

          <h2>Choose your branch</h2>

          <label htmlFor="tb-branch">Bank branch</label>

          <select
            id="tb-branch"
            value={branch?.id ?? ''}
            onChange={e => setBranchId(e.target.value)}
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

          <h2>Select banking service</h2>

          <div className="tb-services">
            {services.map(s => (
              <button
                key={s.name}
                className={`tb-service ${
                  service === s.name ? 'tb-selected' : ''
                }`}
                aria-pressed={service === s.name}
                onClick={() => setService(s.name)}
              >
                <Ticket size={19} />
                <strong>{s.name}</strong>
                <span>{s.minutes} min service</span>
              </button>
            ))}
          </div>
        </section>

        <section className="tb-card">
          <div className="tb-eyebrow">
            <Sparkles size={16} /> SMART WAIT ESTIMATION
          </div>

          <h2>Your visit estimate</h2>

          {branch && estimate ? (
            <>
              <div className="tb-estimate">
                <Clock size={30} />
                <strong>{estimate.estimatedWait} min</strong>
                <span>Estimated waiting time</span>
              </div>

              <div className="tb-metric">
                <span><Users size={17} /> Customers ahead</span>
                <strong>~{estimate.customersAhead}</strong>
              </div>

              <div className="tb-metric">
                <span><Clock size={17} /> Service duration</span>
                <strong>{estimate.serviceMinutes} min</strong>
              </div>

              <div className="tb-metric">
                <span>Total estimated visit</span>
                <strong>{estimate.totalMinutes} min</strong>
              </div>

              <div className="tb-metric">
                <span>Branch capacity utilization</span>
                <strong>{branch.load}%</strong>
              </div>

              <div className="tb-progress">
                <div style={{
                  width: `${Math.min(100, Math.max(0, branch.load))}%`,
                  background: branch.load >= config.criticalThreshold
                    ? '#fb7185' : '#2dd4bf'
                }} />
              </div>

              {(branch.load >= config.criticalThreshold ||
                estimate.estimatedWait > config.maximumWait) && (
                <div className="tb-warning">
                  <AlertTriangle size={20} />
                  This branch may have longer waiting times.
                </div>
              )}

              {config.autoRecommendations &&
                alternatives.map(item => (
                  <button
                    className="tb-alternative"
                    key={item.branch.id}
                    onClick={() => setBranchId(item.branch.id)}
                  >
                    <Sparkles size={19} />
                    <div>
                      <strong>{item.branch.name}</strong>
                      <span>
                        Save approximately {
                          estimate.estimatedWait - item.estimatedWait
                        } minutes
                      </span>
                    </div>
                    <ArrowRight size={18} />
                  </button>
                ))
              }

              {duplicate && (
                <p className="tb-muted">
                  You already have an active token for this service
                  at this branch.
                </p>
              )}

              <button
                className="tb-primary"
                disabled={duplicate || config.maintenanceMode}
                onClick={bookToken}
              >
                <Ticket size={19} />
                Confirm & Generate Digital Token
              </button>

              <p className="tb-muted">
                Estimates use synthetic branch data and local bookings.
                They are not live queue measurements.
              </p>
            </>
          ) : (
            <p>No branches are currently available for booking.</p>
          )}
        </section>
      </div>

      {created && (
        <motion.section
          className="tb-pass"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="tb-eyebrow">
            <CheckCircle2 size={19} /> DIGITAL BANKING PASS
          </div>

          <span>Your token reference</span>
          <h2>{displayToken(created.id)}</h2>
          <h3>{branchName(created.branchId)}</h3>

          <div className="tb-pass-details">
            <div>
              <span>Banking service</span>
              <strong>{created.service}</strong>
            </div>
            <div>
              <span>Estimated wait at booking</span>
              <strong>{created.estimatedWait} min</strong>
            </div>
            <div>
              <span>Token status</span>
              <strong>{created.status}</strong>
            </div>
          </div>

          <div className="tb-actions">
            <button
              className="tb-primary"
              onClick={() => receipt(created.id)}
            >
              <Download size={18} /> Download PDF
            </button>

            <button
              className="tb-secondary"
              onClick={() => onNavigate('Track Queue')}
            >
              <Activity size={18} /> Track Queue
            </button>
          </div>
        </motion.section>
      )}

      <section className="tb-card">
        <div className="tb-history-heading">
          <div>
            <div className="tb-eyebrow">
              <History size={16} /> BOOKING HISTORY
            </div>
            <h2>Your Digital Tokens</h2>
          </div>

          <select
            aria-label="Filter token history"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            {['All', 'Waiting', 'Serving', 'Completed', 'Cancelled']
              .map(status => (
                <option key={status}>{status}</option>
              ))}
          </select>
        </div>

        {!history.length ? (
          <div className="tb-empty">
            <Ticket size={40} />
            <h3>No tokens found</h3>
            <p>Your digital bookings will appear here.</p>
          </div>
        ) : (
          <div className="tb-table-scroll">
            <table className="tb-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Branch</th>
                  <th>Service</th>
                  <th>Booked At</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map(t => (
                  <tr key={t.id}>
                    <td>{displayToken(t.id)}</td>
                    <td>{branchName(t.branchId)}</td>
                    <td>{t.service}</td>
                    <td>{new Date(t.createdAt).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`tb-status ${t.status.toLowerCase()}`}>
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <div className="tb-row-actions">
                        <button
                          title="Download receipt"
                          aria-label="Download receipt"
                          onClick={() => receipt(t.id)}
                        >
                          <Download size={17} />
                        </button>

                        {t.status === 'Waiting' && (
                          <button
                            title="Cancel token"
                            aria-label="Cancel token"
                            onClick={() => cancel(t.id)}
                          >
                            <XCircle size={17} />
                          </button>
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

      <p className="tb-muted">
        BranchIQ AI - Synthetic demonstration environment.
        No real banking reservation is created.
      </p>

    </div>
  )
}
