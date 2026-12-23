import DigitalServices from '../../features/customer/digital/DigitalServices'
import FeedbackSupport from '../../features/customer/support/FeedbackSupport'
import CustomerProfilePage from '../../features/customer/profile/CustomerProfilePage'
import BankingAssistant from '../../features/customer/assistant/BankingAssistant'
import QueueTracking from '../../features/customer/tracking/QueueTracking'
import AppointmentBooking from '../../features/customer/appointments/AppointmentBooking'
import TokenBooking from '../../features/customer/tokens/TokenBooking'
import BranchFinder from '../../features/customer/branches/BranchFinder'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Landmark, LayoutDashboard, MapPin, Ticket,
  CalendarDays, Activity, Bot, Smartphone,
  MessageSquare, UserCircle, Bell, LogOut,
  Menu, X, ArrowRight, Sparkles, Clock,
  Building2, ChevronRight, ShieldCheck,
  TrendingDown, CheckCircle2
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useAdminStore } from '../../features/admin/store/adminStore'
import { useCustomerStore } from '../../features/customer/store/customerStore'
import './CustomerPortal.css'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Find a Branch', icon: MapPin },
  { name: 'Book Token', icon: Ticket },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Track Queue', icon: Activity },
  { name: 'AI Assistant', icon: Bot },
  { name: 'Digital Services', icon: Smartphone },
  { name: 'Feedback & Support', icon: MessageSquare },
  { name: 'My Profile', icon: UserCircle }
]

const services = [
  { name: 'Book Token', icon: Ticket, color: '#2dd4bf', text: 'Skip unnecessary waiting' },
  { name: 'Appointments', icon: CalendarDays, color: '#60a5fa', text: 'Plan your next visit' },
  { name: 'Find a Branch', icon: MapPin, color: '#a78bfa', text: 'Discover less busy branches' },
  { name: 'Track Queue', icon: Activity, color: '#fbbf24', text: 'Follow your service progress' },
  { name: 'AI Assistant', icon: Bot, color: '#2dd4bf', text: 'Get intelligent assistance' },
  { name: 'Digital Services', icon: Smartphone, color: '#fb7185', text: 'Bank without visiting' }
]

export default function CustomerPortal() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [active, setActive] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showAlerts, setShowAlerts] = useState(false)

  const branches = useAdminStore(state => state.branches)
  const tokens = useCustomerStore(state => state.tokens)
  const appointments = useCustomerStore(state => state.appointments)

  const available = branches.filter(b => b.active)

  const recommended = [...available].sort(
    (a, b) => a.wait - b.wait || a.load - b.load
  )[0]

  const activeTokens = tokens.filter(
    t => t.status === 'Waiting' || t.status === 'Serving'
  )

  const upcoming = appointments.filter(
    a => a.status === 'Booked' &&
      new Date(`${a.date}T${a.time}`).getTime() >= Date.now()
  )

  const hour = new Date().getHours()

  const greeting = hour < 12
    ? 'Good morning'
    : hour < 17
    ? 'Good afternoon'
    : 'Good evening'

  function openPage(page: string) {
    setActive(page)
    setMobileOpen(false)
    setShowAlerts(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const metrics = [
    { title: 'Active Tokens', value: activeTokens.length, icon: Ticket, color: '#2dd4bf', text: 'Your digital queue' },
    { title: 'Appointments', value: upcoming.length, icon: CalendarDays, color: '#60a5fa', text: 'Upcoming visits' },
    { title: 'Available Branches', value: available.length, icon: Building2, color: '#a78bfa', text: 'Active banking network' },
    { title: 'Lowest Estimated Wait', value: recommended ? `${recommended.wait} min` : 'N/A', icon: Clock, color: '#fbbf24', text: 'Based on demo branch data' }
  ]

  return (
    <div className="cp-shell">

      {mobileOpen && (
        <div className="cp-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`cp-sidebar ${mobileOpen ? 'cp-open' : ''}`}>

        <div className="cp-brand">
          <Landmark size={32} />
          <div>
            <strong>BranchIQ <span>AI</span></strong>
            <small>CUSTOMER BANKING</small>
          </div>
          <button className="cp-mobile-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
            <X />
          </button>
        </div>

        <div className="cp-nav-label">YOUR WORKSPACE</div>

        <nav className="cp-nav">
          {navigation.map(item => (
            <button
              key={item.name}
              className={active === item.name ? 'cp-active' : ''}
              onClick={() => openPage(item.name)}
            >
              <item.icon size={20} />
              <span>{item.name}</span>
              {active === item.name && <ChevronRight size={15} />}
            </button>
          ))}
        </nav>

        <div className="cp-sidebar-bottom">
          <div className="cp-assurance">
            <ShieldCheck size={22} />
            <div>
              <strong>Demo Workspace</strong>
              <small>No real banking transactions</small>
            </div>
          </div>

          <button className="cp-logout" onClick={() => {
            logout()
            navigate('/login')
          }}>
            <LogOut size={19} /> Sign Out
          </button>
        </div>

      </aside>

      <main className="cp-main">

        <header className="cp-topbar">
          <div className="cp-breadcrumb">
            <button className="cp-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
              <Menu />
            </button>
            <span>Customer / {active}</span>
          </div>

          <div className="cp-top-actions">
            <span className="cp-date">
              {new Date().toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric'
              })}
            </span>

            <div className="cp-alert-wrap">
              <button className="cp-icon-btn" aria-label="Notifications" aria-expanded={showAlerts} onClick={() => setShowAlerts(!showAlerts)}>
                <Bell size={20} />
              </button>

              {showAlerts && (
                <div className="cp-alert-panel">
                  <h3>Notifications</h3>
                  <p>{activeTokens.length} active tokens</p>
                  <p>{upcoming.length} upcoming appointments</p>
                  <p>{available.length} available branches</p>
                </div>
              )}
            </div>

            <button className="cp-avatar" aria-label="My profile" onClick={() => openPage('My Profile')}>
              <UserCircle size={26} />
            </button>
          </div>
        </header>

        <motion.div
          key={active}
          className="cp-content"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >

          {active === 'Digital Services' ? (
            <DigitalServices />
          ) : active === 'Feedback & Support' ? (
            <FeedbackSupport />
          ) : active === 'My Profile' ? (
            <CustomerProfilePage />
          ) : active === 'AI Assistant' ? (
            <BankingAssistant onNavigate={openPage} />
          ) : active === 'Track Queue' ? (
            <QueueTracking onNavigate={openPage} />
          ) : active === 'Appointments' ? (
            <AppointmentBooking />
          ) : active === 'Book Token' ? (
            <TokenBooking onNavigate={openPage} />
          ) : active === 'Find a Branch' ? (
            <BranchFinder onNavigate={openPage} />
          ) : active === 'Overview' ? (
            <>
              <div className="cp-heading">
                <div className="cp-eyebrow">
                  <Sparkles size={15} /> INTELLIGENT CUSTOMER EXPERIENCE
                </div>
                <h1>Your Banking Dashboard</h1>
                <p>Everything you need for a smarter branch visit.</p>
              </div>

              <section className="cp-hero">
                <div className="cp-hero-copy">
                  <div className="cp-eyebrow">BANKING, REIMAGINED</div>
                  <h2>{greeting},<br />{user?.name || 'Customer'}!</h2>
                  <p>Less waiting. Smarter decisions. Better banking experiences.</p>

                  <div className="cp-actions">
                    <button className="cp-primary" onClick={() => openPage('Book Token')}>
                      Book a Visit <ArrowRight size={18} />
                    </button>
                    <button className="cp-secondary" onClick={() => openPage('Find a Branch')}>
                      <MapPin size={18} /> Find a Branch
                    </button>
                  </div>
                </div>

                <div className="cp-hero-art">
                  <div className="cp-orbit cp-orbit-one" />
                  <div className="cp-orbit cp-orbit-two" />
                  <div className="cp-orbit cp-orbit-three" />
                  <motion.div
                    className="cp-bank-symbol"
                    animate={{ y: [0, -9, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Landmark size={96} strokeWidth={1.3} />
                  </motion.div>
                  <div className="cp-floating cp-float-one">
                    <CheckCircle2 size={18} /> Smart Banking
                  </div>
                  <div className="cp-floating cp-float-two">
                    <TrendingDown size={18} /> Less Waiting
                  </div>
                </div>
              </section>

              <section className="cp-metrics">
                {metrics.map((item, index) => (
                  <motion.div
                    key={item.title}
                    className="cp-metric"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <div className="cp-metric-top">
                      <span>{item.title}</span>
                      <div className="cp-metric-icon" style={{ color: item.color, background: `${item.color}15` }}>
                        <item.icon size={22} />
                      </div>
                    </div>
                    <strong>{item.value}</strong>
                    <small style={{ color: item.color }}>{item.text}</small>
                  </motion.div>
                ))}
              </section>

              <section className="cp-section">
                <h2>Quick Services</h2>
                <p>Access your essential banking tools in one place.</p>

                <div className="cp-service-grid">
                  {services.map(service => (
                    <motion.button
                      key={service.name}
                      whileHover={{ y: -5 }}
                      className="cp-service"
                      onClick={() => openPage(service.name)}
                    >
                      <div className="cp-service-icon" style={{ color: service.color, background: `${service.color}15` }}>
                        <service.icon size={26} />
                      </div>
                      <strong>{service.name}</strong>
                      <small>{service.text}</small>
                      <ArrowRight className="cp-service-arrow" size={18} />
                    </motion.button>
                  ))}
                </div>
              </section>

              <div className="cp-bottom-grid">
                <section className="cp-panel">
                  <div className="cp-eyebrow"><Sparkles size={16} /> SMART RECOMMENDATION</div>
                  <h2>Recommended Branch</h2>

                  {recommended ? (
                    <>
                      <div className="cp-recommend">
                        <div className="cp-service-icon">
                          <Landmark size={30} />
                        </div>
                        <div>
                          <h3>{recommended.name}</h3>
                          <p>{recommended.city}</p>
                        </div>
                        <span className="cp-tag">Active</span>
                      </div>

                      <div className="cp-load-label">
                        <span>Branch capacity utilization</span>
                        <strong>{recommended.load}%</strong>
                      </div>

                      <div className="cp-progress">
                        <div style={{
                          width: `${Math.max(0, Math.min(100, recommended.load))}%`,
                          background: recommended.load >= 90 ? '#fb7185' : recommended.load >= 80 ? '#fbbf24' : '#2dd4bf'
                        }} />
                      </div>

                      <div className="cp-recommend-stats">
                        <div><Clock size={17} /> {recommended.wait} min wait</div>
                        <div><Building2 size={17} /> {recommended.counters} counters</div>
                      </div>

                      <p className="cp-muted">Selected by lowest estimated waiting time, not geographic distance.</p>

                      <button className="cp-primary" onClick={() => openPage('Find a Branch')}>
                        Explore Branches <ArrowRight size={17} />
                      </button>
                    </>
                  ) : (
                    <p>No active branches are available.</p>
                  )}
                </section>

                <section className="cp-panel">
                  <div className="cp-eyebrow"><Activity size={16} /> YOUR ACTIVITY</div>
                  <h2>Banking Activity</h2>

                  <div className="cp-activity-row">
                    <Ticket size={22} />
                    <div>
                      <strong>Digital Tokens</strong>
                      <p>{activeTokens.length} active tokens</p>
                    </div>
                    <button aria-label="Track tokens" onClick={() => openPage('Track Queue')}><ChevronRight /></button>
                  </div>

                  <div className="cp-activity-row">
                    <CalendarDays size={22} />
                    <div>
                      <strong>Appointments</strong>
                      <p>{upcoming.length} upcoming appointments</p>
                    </div>
                    <button aria-label="View appointments" onClick={() => openPage('Appointments')}><ChevronRight /></button>
                  </div>

                  <div className="cp-activity-row">
                    <MessageSquare size={22} />
                    <div>
                      <strong>Customer Support</strong>
                      <p>Share your banking experience</p>
                    </div>
                    <button aria-label="Open support" onClick={() => openPage('Feedback & Support')}><ChevronRight /></button>
                  </div>
                </section>
              </div>
            </>
          ) : (
            <section className="cp-panel cp-placeholder">
              <Sparkles size={46} />
              <h1>{active}</h1>
              <p>This customer module will be implemented in the next development phase.</p>
              <button className="cp-primary" onClick={() => openPage('Overview')}>
                Back to Dashboard
              </button>
            </section>
          )}

          <footer className="cp-footer">
            <span>BranchIQ AI - Intelligent Customer Banking</span>
            <span>Synthetic demonstration environment</span>
          </footer>

        </motion.div>
      </main>
    </div>
  )
}







