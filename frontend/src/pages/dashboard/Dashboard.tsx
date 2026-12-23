import Settings from '../../features/settings/Settings'
import { useSettings } from '../../features/settings/settingsStore'
import type { CSSProperties } from 'react'
import AICopilot from '../../features/copilot/AICopilot'
import CustomerExperience from '../../features/customer-experience/CustomerExperience'
import WorkforceOptimizer from '../../features/workforce/WorkforceOptimizer'
import BranchIntelligence from '../../features/branches/BranchIntelligence'
import QueueManagement from '../../features/queue/QueueManagement'
import Forecasting from '../../features/forecasting/Forecasting'
import { useState, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, Clock3, Building2, Heart,
  Sparkles, ArrowDownToLine, Activity
} from 'lucide-react'

import Sidebar from '../../components/layout/Sidebar'
import Topbar from '../../components/layout/Topbar'
import KPICard from '../../components/dashboard/KPICard'
import DemandChart from '../../components/charts/DemandChart'
import ServiceChart from '../../components/charts/ServiceChart'
import QueueChart from '../../components/charts/QueueChart'
import BranchPerformance from '../../components/dashboard/BranchPerformance'
import AIInsights from '../../components/dashboard/AIInsights'
import { branches } from '../../data/dashboardData'
import './Dashboard.css'

const ReportsAnalytics = lazy(() => import('../../features/reports/ReportsAnalytics'))

const DigitalTwin = lazy(() => import('../../features/simulation/DigitalTwin'))

const metrics = [
  {
    title: 'Total Customer Visits',
    value: '12,845',
    change: '+12.8% vs last week',
    color: '#2dd4bf',
    icon: Users
  },
  {
    title: 'Average Waiting Time',
    value: '15.4 min',
    change: '18.4% reduction',
    color: '#60a5fa',
    icon: Clock3
  },
  {
    title: 'Monitored Branches',
    value: '5',
    change: '25 branches planned',
    color: '#a78bfa',
    icon: Building2
  },
  {
    title: 'Customer Satisfaction',
    value: '94.6%',
    change: '+4.2% improvement',
    color: '#fbbf24',
    icon: Heart
  }
]

export default function Dashboard() {
  const preferences = useSettings(s => s.preferences)
  const [active, setActive] = useState('Overview')
  const [collapsed, setCollapsed] = useState(false)

  function exportReport() {
    const rows = [
      'Branch,Visits,Average Wait,Capacity,Status',
      ...branches.map(b =>
        `${b.name},${b.visits},${b.wait},${b.load}%,${b.status}`
      )
    ]

    const blob = new Blob([rows.join('\n')], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'BranchIQ-Demo-Report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function renderContent() {
    switch (active) {
      case 'Overview':
        return (
          <>
            <div className="bi-hero">
              <div>
                <div className="bi-eyebrow">
                  <Sparkles size={15} />
                  BANKING INTELLIGENCE
                </div>
                <h1>Executive Overview</h1>
                <p>
                  Monitor, predict and optimize your banking operations.
                </p>
              </div>

              <button className="bi-export" onClick={exportReport}>
                <ArrowDownToLine size={18} />
                Export Report
              </button>
            </div>

            <div className="bi-kpi-grid">
              {metrics.map((metric, index) => (
                <KPICard
                  key={metric.title}
                  {...metric}
                  index={index}
                />
              ))}
            </div>

            <div className="bi-chart-grid">
              <DemandChart />
              <ServiceChart />
            </div>

            <div className="bi-chart-grid">
              <BranchPerformance />
              <AIInsights />
            </div>

            <QueueChart />
          </>
        )

      case 'Demand Forecasting':
        return <Forecasting />

      case 'Queue Monitoring':
        return <QueueManagement />

      case 'Branch Intelligence':
        return <BranchIntelligence />

      case 'Workforce Optimizer':
        return <WorkforceOptimizer />

      case 'Digital Twin':
        return (
          <Suspense fallback={<div className='bi-card'>Loading 3D environment...</div>}>
            <DigitalTwin />
          </Suspense>
        )

      case 'Customer Experience':
        return <CustomerExperience />

      case 'AI Copilot':
        return <AICopilot />

      case 'Reports & Analytics':
        return (
          <Suspense fallback={<div className="bi-card">Loading reports...</div>}>
            <ReportsAnalytics />
          </Suspense>
        )


      case 'Settings':
        return <Settings />

      default:
        return (
          <section className="bi-card bi-module-placeholder">
            <Sparkles size={42} />
            <h2>{active}</h2>
            <p>
              This intelligence module will be implemented
              in the upcoming development phase.
            </p>
          </section>
        )
    }
  }

  return (
    <div className={`bi-app ${collapsed ? 'sidebar-small' : ''} ${preferences.compactMode ? 'bi-compact' : ''}`} style={{ '--bi-user-accent': preferences.accent } as CSSProperties}>
      <Sidebar
        active={active}
        onSelect={setActive}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />

      <main className="bi-main">
        <Topbar />

        <div className="bi-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              className="bi-page"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: preferences.animations ? 0.25 : 0 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>

          <div className="bi-footer">
            <span>
              BranchIQ AI - Intelligent Banking Platform
            </span>
            <span>
              <Activity size={14} />
              Synthetic demonstration data
            </span>
          </div>
        </div>
      </main>
    </div>
  )
}









