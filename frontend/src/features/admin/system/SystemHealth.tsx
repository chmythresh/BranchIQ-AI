import { useEffect, useState, useCallback } from 'react'

import {
  Activity, Server, Database, RefreshCw,
  ShieldCheck, AlertTriangle, Clock,
  Wifi, HardDrive, Cpu, Download,
  CheckCircle2, XCircle
} from 'lucide-react'

import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'

import KPICard from '../../../components/dashboard/KPICard'
import { useDatasetStore } from '../datasets/datasetStore'
import { useModelStore } from '../models/modelStore'
import { useAdminStore } from '../store/adminStore'

import { checkSystem } from './healthEngine'
import type {
  ServiceHealth,
  HealthSnapshot
} from './healthEngine'

import './SystemHealth.css'

export default function SystemHealth() {
  const [services, setServices] = useState<ServiceHealth[]>([])
  const [history, setHistory] = useState<HealthSnapshot[]>([])
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [lastChecked, setLastChecked] = useState('')
  const [checking, setChecking] = useState(false)

  const datasets = useDatasetStore(s => s.datasets)
  const models = useModelStore(s => s.models)
  const activeId = useModelStore(s => s.activeId)
  const branches = useAdminStore(s => s.branches)

  const runDiagnostics = useCallback(async () => {
    setChecking(true)

    try {
      const result = await checkSystem()

      setServices(result.services)

      setHistory(previous => [
        ...previous,
        result.snapshot
      ].slice(-30))

      setLastChecked(new Date().toLocaleTimeString())
    } finally {
      setChecking(false)
    }
  }, [])

  useEffect(() => {
    void runDiagnostics()
  }, [runDiagnostics])

  useEffect(() => {
    if (!autoRefresh) return

    const timer = window.setInterval(
      () => void runDiagnostics(), 5000
    )

    return () => window.clearInterval(timer)
  }, [autoRefresh, runDiagnostics])

  const operational = services.filter(
    s => s.status === 'Operational'
  ).length

  const unavailable = services.filter(
    s => s.status === 'Unavailable'
  ).length

  const pending = services.filter(
    s => s.status === 'Pending'
  ).length

  const latest = history[history.length - 1]

  const records = datasets.reduce(
    (sum, dataset) => sum + dataset.rows.length, 0
  )

  const metrics = [
    {
      title: 'Operational Services',
      value: String(operational),
      change: 'Available local capabilities',
      icon: Activity,
      color: '#2dd4bf'
    },
    {
      title: 'Storage Check Time',
      value: latest ? `${latest.latency} ms` : '--',
      change: 'Measured browser operation',
      icon: Clock,
      color: '#60a5fa'
    },
    {
      title: 'Active Issues',
      value: String(unavailable),
      change: 'Detected local failures',
      icon: AlertTriangle,
      color: '#fb7185'
    },
    {
      title: 'Pending Integrations',
      value: String(pending),
      change: 'Backend services not connected',
      icon: Server,
      color: '#a78bfa'
    }
  ]

  function exportReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      environment: 'Frontend Demonstration',
      services,
      diagnostics: history,
      assets: {
        branches: branches.length,
        datasets: datasets.length,
        records,
        models: models.length,
        activeModel: activeId || null
      }
    }

    const url = URL.createObjectURL(
      new Blob(
        [JSON.stringify(report, null, 2)],
        { type: 'application/json' }
      )
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'BranchIQ-System-Health.json'
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const tooltipStyle = {
    background: '#111827',
    border: '1px solid #334155',
    borderRadius: 10
  }

  return (
    <div className="sh-page">

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <Activity size={16} />
            ENTERPRISE INFRASTRUCTURE MONITORING
          </div>

          <h1>System Health</h1>

          <p>
            Monitor platform availability, diagnostics
            and infrastructure readiness.
          </p>
        </div>

        <div className="sh-actions">
          <button className="bm-secondary"
            onClick={exportReport}>
            <Download size={17} /> Export Report
          </button>

          <button className="bm-primary"
            disabled={checking}
            onClick={() => void runDiagnostics()}>
            <RefreshCw size={17} />
            Run Diagnostics
          </button>
        </div>
      </div>

      <div className="sh-banner">
        <div className="sh-pulse">
          <Activity size={35} />
        </div>

        <div className="sh-banner-content">
          <small>PLATFORM STATUS</small>

          <h2>
            {!services.length
              ? 'Checking Local Services'
              : unavailable
                ? 'Local Service Issues Detected'
                : 'Local Services Operational'}
          </h2>

          <p>
            Frontend diagnostics are active.
            Backend infrastructure integration is pending.
          </p>
        </div>

        <div className="sh-refresh">
          <label>
            <input type="checkbox"
              checked={autoRefresh}
              onChange={e => setAutoRefresh(e.target.checked)}
            />
            Auto refresh
          </label>

          <small>Every 5 seconds</small>
          <small>Last check: {lastChecked || '--'}</small>
        </div>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title}
            {...metric} index={index} />
        ))}
      </div>

      <section className="bi-card">
        <h3>Infrastructure Service Monitor</h3>

        <p className="sh-muted">
          Current local availability and integration readiness
        </p>

        <div className="sh-service-grid">
          {services.map((service, index) => {
            const icons = [
              Cpu, HardDrive, Wifi, Server,
              Database, Database, Activity, ShieldCheck
            ]

            const Icon = icons[index] || Server

            return (
              <div className="sh-service" key={service.name}>
                <div className="sh-service-top">
                  <div className="sh-service-icon">
                    <Icon size={23} />
                  </div>

                  <span className={
                    `sh-status ${service.status.toLowerCase()}`
                  }>
                    <span />
                    {service.status}
                  </span>
                </div>

                <h3>{service.name}</h3>
                <p>{service.description}</p>

                <div className="sh-service-bottom">
                  <span>Check duration</span>
                  <strong>
                    {service.latency === null
                      ? 'N/A'
                      : `${service.latency} ms`}
                  </strong>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="sh-grid">

        <section className="bi-card">
          <h3>Diagnostic Performance</h3>

          <p className="sh-muted">
            Browser storage check duration in milliseconds
          </p>

          <ResponsiveContainer width="100%" height={270}>
            <AreaChart data={history}>
              <defs>
                <linearGradient id="shLatency"
                  x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"
                    stopColor="#2dd4bf" stopOpacity={0.4} />
                  <stop offset="100%"
                    stopColor="#2dd4bf" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#263244"
                strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="time"
                tick={{ fill: '#94a3b8', fontSize: 10 }} />

              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }} />

              <Tooltip contentStyle={tooltipStyle} />

              <Area type="monotone" dataKey="latency"
                name="Check duration (ms)"
                stroke="#2dd4bf" strokeWidth={2}
                fill="url(#shLatency)" />
            </AreaChart>
          </ResponsiveContainer>
        </section>

        <section className="bi-card">
          <h3>Workspace Storage Analytics</h3>

          <p className="sh-muted">
            BranchIQ local storage payload in KB
          </p>

          <ResponsiveContainer width="100%" height={270}>
            <AreaChart data={history}>
              <defs>
                <linearGradient id="shStorage"
                  x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"
                    stopColor="#a78bfa" stopOpacity={0.4} />
                  <stop offset="100%"
                    stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#263244"
                strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="time"
                tick={{ fill: '#94a3b8', fontSize: 10 }} />

              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }} />

              <Tooltip contentStyle={tooltipStyle} />

              <Area type="monotone" dataKey="storage"
                name="Storage (KB)"
                stroke="#a78bfa" strokeWidth={2}
                fill="url(#shStorage)" />
            </AreaChart>
          </ResponsiveContainer>
        </section>
      </div>

      <div className="sh-grid">

        <section className="bi-card">
          <h3>Platform Asset Inventory</h3>

          <p className="sh-muted">
            Connected frontend workspace records
          </p>

          {[
            ['Registered Branches', branches.length],
            ['Registered Datasets', datasets.length],
            ['Banking Records', records],
            ['Trained Model Versions', models.length],
            ['Active Registry Models', activeId ? 1 : 0],
            ['Local Storage', `${latest?.storage || 0} KB`]
          ].map(([label, value]) => (
            <div className="sh-detail" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>

        <section className="bi-card">
          <h3>Active Incident Monitor</h3>

          <p className="sh-muted">
            Current local service failures
          </p>

          {!unavailable ? (
            <div className="sh-no-incidents">
              <CheckCircle2 size={45} />
              <h3>No Active Local Incidents</h3>
              <p>No failures detected by current diagnostics.</p>
            </div>
          ) : services.filter(
            service => service.status === 'Unavailable'
          ).map(service => (
            <div className="sh-incident" key={service.name}>
              <XCircle size={22} />

              <div>
                <strong>{service.name}</strong>
                <p>Local service check failed.</p>
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className="bi-card">
        <h3>Server Resource Monitoring</h3>

        <p className="sh-muted">
          Real infrastructure metrics will appear after
          backend monitoring integration.
        </p>

        <div className="sh-resource-grid">
          {[
            'Server CPU Usage',
            'Server Memory Usage',
            'Database Connections',
            'API Response Time'
          ].map(label => (
            <div className="sh-resource" key={label}>
              <Cpu size={24} />
              <span>{label}</span>
              <strong>--</strong>
              <small>Awaiting backend telemetry</small>
            </div>
          ))}
        </div>
      </section>

      <div className="sh-footer">
        <ShieldCheck size={17} />
        BranchIQ AI Infrastructure Command Center
        | Frontend diagnostic environment
      </div>

    </div>
  )
}
