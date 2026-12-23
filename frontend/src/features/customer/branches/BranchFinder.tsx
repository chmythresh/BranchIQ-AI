import { useState, lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import {
  MapPin, LocateFixed, Search, Building2,
  Clock, Sparkles, Heart, Ticket, CalendarDays,
  Star, Navigation, Activity, CheckCircle2
} from 'lucide-react'

import { useAdminStore } from '../../admin/store/adminStore'
import { useGlobalSettings } from '../../admin/settings/globalSettingsStore'
import { useCustomerStore } from '../store/customerStore'

import {
  distanceKm, congestion, branchColor, recommendBranch
} from './branchFinderEngine'

import type { Location } from './branchFinderEngine'

import './BranchFinder.css'

const BranchMap = lazy(() => import('./BranchMap'))

export default function BranchFinder({
  onNavigate
}: {
  onNavigate: (page: string) => void
}) {
  const branches = useAdminStore(s => s.branches)
  const config = useGlobalSettings(s => s.configuration)
  const preferred = useCustomerStore(s => s.preferredBranch)
  const setPreferred = useCustomerStore(s => s.setPreferredBranch)

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('wait')
  const [selectedId, setSelectedId] = useState('')
  const [location, setLocation] = useState<Location | null>(null)
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState('')

  const active = branches.filter(b => b.active)
  const critical = config.criticalThreshold

  const recommended = recommendBranch(active, location)

  const visible = active.filter(b =>
    `${b.name} ${b.city} ${b.id}`
      .toLowerCase().includes(query.toLowerCase()) &&
    (filter === 'All' || congestion(b.load, critical) === filter)
  ).sort((a, b) => {
    if (sort === 'distance' && location)
      return distanceKm(location, a) - distanceKm(location, b)

    if (sort === 'satisfaction')
      return b.satisfaction - a.satisfaction

    if (sort === 'load') return a.load - b.load

    return a.wait - b.wait
  })

  const selected = visible.find(b => b.id === selectedId)

  function locate() {
    if (!navigator.geolocation) {
      setMessage('Geolocation is not supported by this browser.')
      return
    }

    setLocating(true)
    setMessage('')

    navigator.geolocation.getCurrentPosition(
      position => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        setSelectedId('')
        setSort('distance')
        setLocating(false)
        setMessage('Location detected. Branches sorted by distance.')
      },
      () => {
        setLocating(false)
        setMessage('Unable to access location. Check browser permissions.')
      },
      { enableHighAccuracy: true, timeout: 15000 }
    )
  }

  function book(id: string, page: string) {
    setPreferred(id)
    onNavigate(page)
  }

  return (
    <div className="bf-root">
      <div className="cp-heading">
        <div className="cp-eyebrow">
          <MapPin size={16} /> INTELLIGENT BRANCH DISCOVERY
        </div>
        <h1>Find Your Ideal Branch</h1>
        <p>Discover smarter banking destinations with less waiting.</p>
      </div>

      <div className="bf-toolbar">
        <div className="bf-search">
          <Search size={20} />
          <input
            placeholder="Search branch, city or branch ID..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <button
          className="cp-primary"
          disabled={locating}
          onClick={locate}
        >
          <LocateFixed size={19} />
          {locating ? 'Locating...' : 'Locate Me'}
        </button>
      </div>

      {message && <div className="bf-message">{message}</div>}

      <div className="bf-metrics">
        {[
          { title: 'Available Branches', value: active.length, icon: Building2, color: '#2dd4bf' },
          { title: 'Lowest Estimated Wait', value: active.length ? `${Math.min(...active.map(b => b.wait))} min` : 'N/A', icon: Clock, color: '#60a5fa' },
          { title: 'High Congestion', value: active.filter(b => b.load >= critical - 10).length, icon: Activity, color: '#fb7185' }
        ].map(item => (
          <div className="bf-metric" key={item.title}>
            <item.icon size={24} style={{ color: item.color }} />
            <span>{item.title}</span>
            <strong style={{ color: item.color }}>{item.value}</strong>
          </div>
        ))}
      </div>

      {recommended && config.autoRecommendations && (
        <motion.section
          className="bf-recommendation"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="bf-rec-icon"><Sparkles size={34} /></div>

          <div className="bf-rec-copy">
            <div className="cp-eyebrow">SMART RECOMMENDATION</div>
            <h2>{recommended.name}</h2>
            <p>
              Recommended using estimated waiting time, congestion,
              customer satisfaction{location ? ' and geographic distance' : ''}.
            </p>
            <div className="bf-rec-stats">
              <span><Clock size={16} /> {recommended.wait} min</span>
              <span><Star size={16} /> {recommended.satisfaction}% satisfaction</span>
              <span><Activity size={16} /> {recommended.load}% load</span>
            </div>
          </div>

          <button className="cp-primary"
            onClick={() => book(recommended.id, 'Book Token')}>
            <Ticket size={18} /> Book Token
          </button>
        </motion.section>
      )}

      <section className="bf-map-panel">
        <div className="bf-section-heading">
          <div>
            <h2>Banking Network Map</h2>
            <p>Explore branch locations and estimated congestion.</p>
          </div>
          <span className="bf-map-label">
            <Navigation size={16} /> Geographic View
          </span>
        </div>

        <Suspense fallback={<div className="bf-map-loading">Loading geographic map...</div>}>
          <BranchMap
            branches={visible}
            selected={selected}
            location={location}
            critical={critical}
            onSelect={setSelectedId}
          />
        </Suspense>

        <div className="bf-legend">
          <span><i style={{ background: '#2dd4bf' }} /> Optimal</span>
          <span><i style={{ background: '#fbbf24' }} /> Busy</span>
          <span><i style={{ background: '#fb7185' }} /> Critical</span>
          <span><i style={{ background: '#2563eb' }} /> Your Location</span>
        </div>
      </section>

      <div className="bf-section-heading">
        <div>
          <h2>Branch Directory</h2>
          <p>{visible.length} of {active.length} available branches</p>
        </div>

        <div className="bf-filters">
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All Load Levels</option>
            <option>Optimal</option>
            <option>Busy</option>
            <option>Critical</option>
          </select>

          <select value={sort} onChange={e => setSort(e.target.value)}>
            <option value="wait">Lowest Wait</option>
            <option value="distance" disabled={!location}>Nearest Branch</option>
            <option value="satisfaction">Highest Satisfaction</option>
            <option value="load">Lowest Congestion</option>
          </select>
        </div>
      </div>

      <div className="bf-grid">
        {visible.map(branch => (
          <motion.article
            layout
            key={branch.id}
            className={`bf-branch ${selectedId === branch.id ? 'bf-selected' : ''}`}
          >
            <div className="bf-branch-top">
              <div className="bf-building"><Building2 size={27} /></div>

              <span className="bf-status" style={{
                color: branchColor(branch.load, critical),
                background: `${branchColor(branch.load, critical)}15`
              }}>
                {congestion(branch.load, critical)}
              </span>
            </div>

            <h3>{branch.name}</h3>
            <p><MapPin size={15} /> {branch.city} - {branch.id}</p>

            {location && (
              <p><Navigation size={15} /> {distanceKm(location, branch)} km straight-line distance</p>
            )}

            <div className="bf-branch-stats">
              <div><Clock size={18} /><strong>{branch.wait} min</strong><small>Est. Wait</small></div>
              <div><Star size={18} /><strong>{branch.satisfaction}%</strong><small>Satisfaction</small></div>
              <div><Building2 size={18} /><strong>{branch.counters}</strong><small>Counters</small></div>
            </div>

            <div className="bf-load">
              <span>Capacity Utilization</span>
              <strong>{branch.load}%</strong>
            </div>

            <div className="bf-progress">
              <div style={{
                width: `${Math.max(0, Math.min(100, branch.load))}%`,
                background: branchColor(branch.load, critical)
              }} />
            </div>

            <div className="bf-card-actions">
              <button className="cp-primary"
                onClick={() => book(branch.id, 'Book Token')}>
                <Ticket size={16} /> Book Token
              </button>

              <button className="cp-secondary"
                onClick={() => book(branch.id, 'Appointments')}>
                <CalendarDays size={16} /> Appointment
              </button>
            </div>

            <div className="bf-card-footer">
              <button onClick={() => setSelectedId(branch.id)}>
                <MapPin size={16} /> View on Map
              </button>

              <button
                className={preferred === branch.id ? 'bf-preferred' : ''}
                onClick={() => setPreferred(branch.id)}
              >
                {preferred === branch.id
                  ? <CheckCircle2 size={16} />
                  : <Heart size={16} />}
                {preferred === branch.id ? 'Preferred' : 'Set Preferred'}
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      {!visible.length && (
        <div className="bf-empty">
          <Search size={38} />
          <h3>No matching branches</h3>
          <p>Try another search or congestion filter.</p>
          <button className="cp-secondary" onClick={() => {
            setQuery('')
            setFilter('All')
          }}>Clear Filters</button>
        </div>
      )}

      <div className="bf-disclaimer">
        Branch locations and operational metrics are demonstration records.
        Waiting times are estimates, not live banking information.
        GPS coordinates are used locally for distance calculations.
      </div>
    </div>
  )
}
