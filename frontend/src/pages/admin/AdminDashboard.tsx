import GlobalSettings from '../../features/admin/settings/GlobalSettings'
import AuditLogs from '../../features/admin/audit/AuditLogs'
import SystemHealth from '../../features/admin/system/SystemHealth'
import ModelManagement from '../../features/admin/models/ModelManagement'
import DatasetManagement from '../../features/admin/datasets/DatasetManagement'
import UserManagement from '../../features/admin/users/UserManagement'
import EmployeeManagement from '../../features/admin/employees/EmployeeManagement'
import BranchManagement from '../../features/admin/branches/BranchManagement'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

import {
  Landmark, LayoutDashboard, Building2,
  Users, ShieldCheck, Database, BrainCircuit,
  Activity, FileText, Settings, LogOut,
  Bell, Menu, AlertTriangle, ArrowRight,
  TrendingUp, Server
} from 'lucide-react'

import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell
} from 'recharts'

import { useAuth } from '../../context/AuthContext'
import { useAdminStore } from '../../features/admin/store/adminStore'
import KPICard from '../../components/dashboard/KPICard'

import '../dashboard/Dashboard.css'
import './AdminDashboard.css'

const menu = [
  { name: 'Admin Overview', icon: LayoutDashboard },
  { name: 'Branch Management', icon: Building2 },
  { name: 'Employee Management', icon: Users },
  { name: 'User Management', icon: ShieldCheck },
  { name: 'Dataset Management', icon: Database },
  { name: 'ML Model Management', icon: BrainCircuit },
  { name: 'System Health', icon: Activity },
  { name: 'Audit Logs', icon: FileText },
  { name: 'Global Settings', icon: Settings }
]

export default function AdminDashboard() {

  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const branchNetwork = useAdminStore(s => s.branches)

  const [active, setActive] = useState('Admin Overview')
  const [collapsed, setCollapsed] = useState(false)
  const [showAlerts, setShowAlerts] = useState(false)

  const employees = branchNetwork.reduce(
    (sum, b) => sum + b.staff, 0
  )

  const visits = branchNetwork.reduce(
    (sum, b) => sum + b.visits, 0
  )

  const critical = branchNetwork.filter(b => b.active && b.load >= 90)

  const distribution = [
    {
      name: 'Optimal',
      value: branchNetwork.filter(b => b.load < 80).length,
      color: '#2dd4bf'
    },
    {
      name: 'High Load',
      value: branchNetwork.filter(b =>
        b.load >= 80 && b.load < 90
      ).length,
      color: '#fbbf24'
    },
    {
      name: 'Critical',
      value: critical.length,
      color: '#fb7185'
    }
  ]

  const metrics = [
    {
      title: 'Total Branches',
      value: String(branchNetwork.length),
      change: 'Monitored banking network',
      color: '#2dd4bf',
      icon: Building2
    },
    {
      title: 'Total Employees',
      value: String(employees),
      change: 'Synthetic workforce records',
      color: '#60a5fa',
      icon: Users
    },
    {
      title: 'Critical Branches',
      value: String(critical.length),
      change: 'Requires operational review',
      color: '#fb7185',
      icon: AlertTriangle
    },
    {
      title: 'Recorded Visits',
      value: visits.toLocaleString('en-IN'),
      change: 'Sample network activity',
      color: '#a78bfa',
      icon: TrendingUp
    }
  ]

  function renderOverview() {
    return (
      <>
        <div className="ad-hero">
          <div>
            <div className="bi-eyebrow">
              <ShieldCheck size={16} />
              ENTERPRISE CONTROL CENTER
            </div>

            <h1>Admin Command Center</h1>

            <p>
              Manage your banking network, workforce,
              intelligence models and platform operations.
            </p>
          </div>

          <div className="ad-access">
            <ShieldCheck size={18} />
            Administrator Workspace
          </div>
        </div>

        <div className="ad-welcome">
          <div>
            <small>BRANCHIQ ENTERPRISE</small>
            <h2>Welcome back, {user?.name}</h2>
            <p>
              Your centralized banking intelligence
              and administration workspace.
            </p>

            <button onClick={() =>
              setActive('Branch Management')
            }>
              Manage Banking Network
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="ad-welcome-art">
            <div className="ad-orbit orbit-one" />
            <div className="ad-orbit orbit-two" />
            <div className="ad-orbit orbit-three" />
            <Landmark size={85} strokeWidth={1.2} />
          </div>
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

        <div className="ad-chart-grid">

          <section className="bi-card ad-chart">
            <h3>Branch Capacity Intelligence</h3>
            <p>Current sample utilization across branches</p>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchNetwork}>
                <CartesianGrid
                  stroke="#263244"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="city"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  unit="%"
                />

                <Tooltip
                  contentStyle={{
                    background: '#080c16',
                    border: '1px solid #334155',
                    borderRadius: 12
                  }}
                  cursor={{ fill: '#ffffff08' }}
                />

                <Bar
                  dataKey="load"
                  name="Capacity utilization"
                  radius={[7, 7, 0, 0]}
                >
                  {branchNetwork.map(b => (
                    <Cell
                      key={b.id}
                      fill={
                        b.load >= 90 ? '#fb7185'
                        : b.load >= 80 ? '#fbbf24'
                        : '#2dd4bf'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </section>

          <section className="bi-card ad-chart">
            <h3>Network Health Distribution</h3>
            <p>Branch operational load categories</p>

            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  stroke="none"
                >
                  {distribution.map(d => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="ad-legend">
              {distribution.map(d => (
                <div key={d.name}>
                  <i style={{ background: d.color }} />
                  <span>{d.name}</span>
                  <strong>{d.value}</strong>
                </div>
              ))}
            </div>
          </section>

        </div>

        <section className="bi-card">
          <div className="ad-section-heading">
            <div>
              <h3>Banking Network Overview</h3>
              <p>Branch performance and workforce capacity</p>
            </div>

            <button className="ad-link"
              onClick={() => setActive('Branch Management')}>
              View Branches <ArrowRight size={16} />
            </button>
          </div>

          <div className="bi-table-scroll">
            <table className="bi-table">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Employees</th>
                  <th>Visits</th>
                  <th>Capacity</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {branchNetwork.map(b => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.name}</strong>
                      <small className="ad-branch-id">{b.id}</small>
                    </td>

                    <td>{b.staff}</td>
                    <td>{b.visits.toLocaleString()}</td>

                    <td>
                      <div className="ad-load">
                        <span>{b.load}%</span>

                        <div className="ad-progress">
                          <i style={{
                            width: `${b.load}%`,
                            background: b.load >= 90
                              ? '#fb7185'
                              : b.load >= 80
                              ? '#fbbf24'
                              : '#2dd4bf'
                          }} />
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={
                        `ad-status ${
                          b.load >= 90 ? 'critical'
                          : b.load >= 80 ? 'high'
                          : 'optimal'
                        }`
                      }>
                        {b.load >= 90 ? 'Critical'
                          : b.load >= 80 ? 'High Load'
                          : 'Optimal'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bi-card">
          <h3>Administration Quick Actions</h3>

          <div className="ad-quick-grid">
            {menu.slice(1).map(item => (
              <button
                key={item.name}
                onClick={() => setActive(item.name)}
              >
                <item.icon size={24} />
                <strong>{item.name}</strong>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </section>

        <section className="bi-card">
          <h3>Platform Integration Status</h3>

          <div className="ad-system-grid">
            {[
              { name: 'React Frontend', status: 'Available', icon: Activity },
              { name: 'FastAPI Backend', status: 'Pending', icon: Server },
              { name: 'PostgreSQL', status: 'Pending', icon: Database },
              { name: 'ML Engine', status: 'Pending', icon: BrainCircuit }
            ].map(service => (
              <div key={service.name}>
                <service.icon size={23} />
                <strong>{service.name}</strong>
                <span className={
                  service.status === 'Available'
                    ? 'ad-online' : 'ad-pending'
                }>
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </>
    )
  }

  return (
    <div className={`ad-app ${collapsed ? 'ad-collapsed' : ''}`}>

      <aside className="ad-sidebar">

        <div className="ad-brand">
          <Landmark size={29} />

          {!collapsed && (
            <div>
              <strong>BranchIQ <span>AI</span></strong>
              <small>ADMINISTRATION</small>
            </div>
          )}
        </div>

        <button
          className="ad-collapse"
          aria-label="Toggle sidebar"
          onClick={() => setCollapsed(!collapsed)}
        >
          <Menu size={20} />
        </button>

        {!collapsed && (
          <small className="ad-menu-label">
            ENTERPRISE MANAGEMENT
          </small>
        )}

        <nav className="ad-menu">
          {menu.map(item => (
            <button
              key={item.name}
              title={item.name}
              className={active === item.name ? 'active' : ''}
              onClick={() => setActive(item.name)}
            >
              <item.icon size={20} />
              {!collapsed && <span>{item.name}</span>}
            </button>
          ))}
        </nav>

        <div className="ad-sidebar-bottom">
          <div className="ad-profile">
            <div className="ad-avatar">AD</div>

            {!collapsed && (
              <div>
                <strong>{user?.name}</strong>
                <small>Demo administrator</small>
              </div>
            )}
          </div>

          <button className="ad-logout"
            onClick={() => {
              logout()
              navigate('/login')
            }}>
            <LogOut size={19} />
            {!collapsed && 'Sign out'}
          </button>
        </div>

      </aside>

      <main className="ad-main">

        <header className="ad-topbar">
          <span>Administration / {active}</span>

          <div className="ad-topbar-actions">
            <span className="ad-date">
              {new Date().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
            </span>

            <div className="ad-alert-wrap">
              <button
                className="ad-bell"
                aria-label="Notifications"
                aria-expanded={showAlerts}
                onClick={() => setShowAlerts(!showAlerts)}
              >
                <Bell size={20} />
                {critical.length > 0 && <i />}
              </button>

              {showAlerts && (
                <div className="ad-alert-panel">
                  <h3>Operational Alerts</h3>

                  {critical.map(b => (
                    <p key={b.id}>
                      {b.name}: {b.load}% capacity utilization.
                    </p>
                  ))}

                  {!critical.length && <p>No critical alerts.</p>}

                  <small>Synthetic branch data</small>
                </div>
              )}
            </div>

            <span className="ad-demo">
              <Activity size={16} />
              Demo Environment
            </span>
          </div>
        </header>

        <motion.div
          key={active}
          className="ad-content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >

          {active === 'Admin Overview'
            ? renderOverview()
            : active === 'Branch Management'
            ? <BranchManagement />
            : active === 'Employee Management'
            ? <EmployeeManagement />
            : active === 'User Management'
            ? <UserManagement />
            : active === 'Dataset Management'
            ? <DatasetManagement />
            : active === 'ML Model Management'
            ? <ModelManagement />
            : active === 'System Health'
            ? <SystemHealth />
            : active === 'Audit Logs'
            ? <AuditLogs />
            : active === 'Global Settings'
            ? <GlobalSettings />
            : (
              <section className="bi-card ad-placeholder">
                <ShieldCheck size={48} />
                <h1>{active}</h1>
                <p>
                  This administration module is scheduled
                  for the next implementation phase.
                </p>

                <button className="bi-export"
                  onClick={() => setActive('Admin Overview')}>
                  Back to Command Center
                </button>
              </section>
            )
          }

          <footer className="ad-footer">
            <span>BranchIQ AI - Enterprise Administration</span>
            <span>Synthetic demonstration environment</span>
          </footer>

        </motion.div>
      </main>
    </div>
  )
}








