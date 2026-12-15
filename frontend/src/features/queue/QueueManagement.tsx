import { useEffect, useState } from 'react'
import {
  Users, Clock3, CheckCircle, Monitor,
  Ticket, Play, Pause, RotateCcw,
  Activity, Sparkles, Plus
} from 'lucide-react'

import KPICard from '../../components/dashboard/KPICard'

import {
  services,
  createInitialState,
  addToken,
  simulateMinute,
  getQueueMetrics
} from './queueEngine'

import './QueueManagement.css'

export default function QueueManagement() {
  const [state, setState] = useState(createInitialState)
  const [running, setRunning] = useState(false)
  const [service, setService] = useState(services[0].name)
  const [elapsed, setElapsed] = useState(0)
  const [filter, setFilter] = useState('All')

  const metrics = getQueueMetrics(state)

  useEffect(() => {
    if (!running) return

    const timer = window.setInterval(() => {
      setState(previous => {
        let next = simulateMinute(previous)

        if (Math.random() < 0.35) {
          const randomService =
            services[Math.floor(Math.random() * services.length)]

          next = addToken(next, randomService.name)
        }

        return next
      })

      setElapsed(previous => previous + 1)
    }, 1000)

    return () => window.clearInterval(timer)
  }, [running])

  function toggleCounter(id: number) {
    setState(previous => {
      const busy = previous.tokens.some(t =>
        t.status === 'Serving' && t.counter === id
      )

      if (busy) return previous

      return {
        ...previous,
        counters: previous.counters.map(c =>
          c.id === id ? { ...c, active: !c.active } : c
        )
      }
    })
  }

  function resetSimulation() {
    setRunning(false)
    setState(createInitialState())
    setElapsed(0)
    setFilter('All')
  }

  const visibleTokens = state.tokens.filter(t =>
    filter === 'All' || t.status === filter
  )

  return (
    <div className="qm-page">

      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <Activity size={16} />
            SERVICE INTELLIGENCE
          </div>

          <h1>Intelligent Queue Management</h1>
          <p>Manage customer flow and optimize service counters.</p>
        </div>

        <span className="bi-tag">SIMULATION MODE</span>
      </div>

      <div className="bi-card qm-controls">
        <div className="qm-control-title">
          <div className={`qm-live-dot ${running ? 'running' : ''}`} />
          <div>
            <strong>{running ? 'Simulation running' : 'Simulation paused'}</strong>
            <p>{elapsed} simulated minutes elapsed</p>
          </div>
        </div>

        <div className="qm-actions">
          <button className="bi-export"
            onClick={() => setRunning(!running)}>
            {running ? <Pause size={17} /> : <Play size={17} />}
            {running ? 'Pause' : 'Start Simulation'}
          </button>

          <button className="qm-secondary" onClick={resetSimulation}>
            <RotateCcw size={17} /> Reset
          </button>
        </div>
      </div>

      <div className="bi-kpi-grid">
        <KPICard title="Waiting Customers"
          value={String(metrics.waiting)}
          change="Current queue"
          color="#fbbf24" icon={Users} index={0} />

        <KPICard title="Queue Clearance Estimate"
          value={metrics.estimatedWait === null
            ? 'N/A' : `${metrics.estimatedWait} min`}
          change="Approximate remaining workload"
          color="#60a5fa" icon={Clock3} index={1} />

        <KPICard title="Active Counters"
          value={`${metrics.active} / 6`}
          change={`${metrics.utilization}% utilization`}
          color="#a78bfa" icon={Monitor} index={2} />

        <KPICard title="Completed Services"
          value={String(metrics.completed)}
          change="Successfully processed"
          color="#2dd4bf" icon={CheckCircle} index={3} />
      </div>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Service Counter Management</h3>
            <p>Manage available service capacity</p>
          </div>
        </div>

        <div className="qm-counter-grid">
          {state.counters.map(counter => {
            const token = state.tokens.find(t =>
              t.counter === counter.id && t.status === 'Serving'
            )

            return (
              <article className={`qm-counter ${
                counter.active ? 'online' : 'offline'
              }`} key={counter.id}>

                <div className="qm-counter-header">
                  <Monitor size={24} />
                  <span>{!counter.active ? 'Closed' :
                    token ? 'Serving' : 'Available'}</span>
                </div>

                <h3>Counter {counter.id}</h3>

                <strong>{token?.id ?? '--'}</strong>

                <p>{token?.service ??
                  (counter.active ? 'Ready for customer' : 'Inactive')}</p>

                {token && (
                  <div className="qm-progress">
                    <div style={{
                      width: `${100 * (1 - token.remaining / token.minutes)}%`
                    }} />
                  </div>
                )}

                <button className="qm-secondary"
                  disabled={Boolean(token)}
                  onClick={() => toggleCounter(counter.id)}>
                  {counter.active ? 'Close Counter' : 'Open Counter'}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3><Ticket size={20} /> Generate Customer Token</h3>
            <p>Select the required banking service</p>
          </div>
        </div>

        <div className="qm-token-form">
          <select value={service}
            aria-label="Banking service"
            onChange={e => setService(e.target.value)}>
            {services.map(s => (
              <option key={s.name} value={s.name}>
                {s.name} - {s.minutes} min
              </option>
            ))}
          </select>

          <button className="bi-export" onClick={() =>
            setState(previous => addToken(previous, service))
          }>
            <Plus size={18} /> Generate Token
          </button>
        </div>
      </section>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Customer Queue</h3>
            <p>Track customer service status</p>
          </div>
        </div>

        <div className="qm-filters">
          {['All', 'Waiting', 'Serving', 'Completed'].map(item => (
            <button key={item}
              className={filter === item ? 'selected' : ''}
              onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>

        <div className="bi-table-scroll qm-table">
          <table className="bi-table">
            <thead>
              <tr>
                <th>Token ID</th>
                <th>Service</th>
                <th>Duration</th>
                <th>Counter</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {visibleTokens.map(token => (
                <tr key={token.id}>
                  <td className="qm-token-id">{token.id}</td>
                  <td>{token.service}</td>
                  <td>{token.minutes} min</td>
                  <td>{token.counter ?? '--'}</td>
                  <td>
                    <span className={`qm-status ${token.status.toLowerCase()}`}>
                      {token.status}
                    </span>
                  </td>
                </tr>
              ))}

              {visibleTokens.length === 0 && (
                <tr>
                  <td colSpan={5}>No matching tokens.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bi-card bi-insights">
        <div className="bi-card-heading">
          <h3><Sparkles size={20} /> Queue Intelligence</h3>
        </div>

        <div className="bi-insight">
          <strong>Congestion analysis</strong>
          <p>
            {metrics.active === 0
              ? 'No active counters. Open a counter to process customers.'
              : metrics.waiting > metrics.active * 3
              ? 'High congestion detected. Consider opening additional counters.'
              : 'Queue volume is within the configured operating threshold.'}
          </p>
        </div>

        <div className="bi-insight">
          <strong>Digital service recommendation</strong>
          <p>
            Offer eligible customers mobile banking and self-service
            alternatives for routine banking transactions.
          </p>
        </div>
      </section>

    </div>
  )
}
