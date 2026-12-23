import { useSettings } from '../../features/settings/settingsStore'
import {
  Landmark, LayoutDashboard, TrendingUp,
  Clock3, Building2, Users, Layers3,
  HeartHandshake, Bot, FileBarChart,
  Settings, LogOut, PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const menu = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Demand Forecasting', icon: TrendingUp },
  { name: 'Queue Monitoring', icon: Clock3 },
  { name: 'Branch Intelligence', icon: Building2 },
  { name: 'Workforce Optimizer', icon: Users },
  { name: 'Digital Twin', icon: Layers3 },
  { name: 'Customer Experience', icon: HeartHandshake },
  { name: 'AI Copilot', icon: Bot },
  { name: 'Reports & Analytics', icon: FileBarChart },
  { name: 'Settings', icon: Settings }
]

type Props = {
  active: string
  onSelect: (name: string) => void
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({
  active, onSelect, collapsed, onToggle
}: Props) {
  const { user, logout } = useAuth()
  const preferences = useSettings(s => s.preferences)
  const displayName = user?.role === 'manager' ? preferences.displayName : user?.name
  const navigate = useNavigate()

  return (
    <aside className={`bi-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="bi-brand">
        <Landmark size={28} />
        {!collapsed && <strong>BranchIQ <span>AI</span></strong>}
      </div>

      <button className="bi-collapse" onClick={onToggle}
        aria-label="Toggle sidebar">
        {collapsed ? <PanelLeftOpen size={19} /> :
          <PanelLeftClose size={19} />}
      </button>

      {!collapsed && <div className="bi-menu-label">WORKSPACE</div>}

      <nav className="bi-menu">
        {menu.map(item => (
          <button
            key={item.name}
            title={item.name}
            className={active === item.name ? 'active' : ''}
            onClick={() => onSelect(item.name)}
          >
            <item.icon size={20} />
            {!collapsed && <span>{item.name}</span>}
          </button>
        ))}
      </nav>

      <div className="bi-sidebar-bottom">
        <div className="bi-profile">
          <div className="bi-avatar">
            {displayName?.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join('')}
          </div>
          {!collapsed && (
            <div>
              <strong>{displayName}</strong>
              <small>Demo workspace</small>
            </div>
          )}
        </div>

        <button className="bi-logout" onClick={() => {
          logout()
          navigate('/login')
        }}>
          <LogOut size={19} />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </aside>
  )
}

