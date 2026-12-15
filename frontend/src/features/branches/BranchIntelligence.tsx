import { useState } from 'react'
import {
  Building2, Users, Clock3, Activity,
  Search, Download, MapPin, Sparkles
} from 'lucide-react'

import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  Cell
} from 'recharts'

import KPICard from '../../components/dashboard/KPICard'

import {
  branchNetwork,
  getBranchStatus,
  getEfficiencyScore,
  recommendBranches
} from './branchEngine'

import './BranchIntelligence.css'

export default function BranchIntelligence() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('load')
  const [selectedId, setSelectedId] = useState('VJA-001')

  const selected = branchNetwork.find(
    b => b.id === selectedId
  ) ?? branchNetwork[0]

  const alternatives = recommendBranches(selected)

  const visible = branchNetwork
    .filter(b =>
      b.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'All' || getBranchStatus(b.load) === filter)
    )
    .sort((a, b) =>
      sort === 'efficiency'
        ? getEfficiencyScore(b) - getEfficiencyScore(a)
        : sort === 'wait'
        ? b.wait - a.wait
        : b.load - a.load
    )

  const totalVisits = branchNetwork.reduce(
    (sum, b) => sum + b.visits, 0
  )

  const averageWait = branchNetwork.reduce(
    (sum, b) => sum + b.wait, 0
  ) / branchNetwork.length

  const overloaded = branchNetwork.filter(
    b => b.load >= 80
  ).length

  function exportReport() {
    const csv = [
      'Branch,Visits,Wait,Capacity,Efficiency,Status',
      ...visible.map(b =>
        `${b.name},${b.visits},${b.wait},${b.load},${getEfficiencyScore(b)},${getBranchStatus(b.load)}`
      )
    ].join('\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'BranchIQ-Branch-Intelligence.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bn-page">

      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <Building2 size={16} />
            NETWORK INTELLIGENCE
          </div>

          <h1>Branch Intelligence</h1>

          <p>
            Analyze branch performance and optimize network capacity.
          </p>
        </div>

        <button className="bi-export" onClick={exportReport}>
          <Download size={18} /> Export Report
        </button>
      </div>

      <div className="bi-kpi-grid">
        <KPICard title="Branch Network"
          value={String(branchNetwork.length)}
          change="Synthetic monitored branches"
          color="#2dd4bf" icon={Building2} index={0} />

        <KPICard title="Total Customer Visits"
          value={totalVisits.toLocaleString('en-IN')}
          change="Across demo branches"
          color="#60a5fa" icon={Users} index={1} />

        <KPICard title="Average Branch Wait"
          value={`${averageWait.toFixed(1)} min`}
          change="Unweighted branch average"
          color="#a78bfa" icon={Clock3} index={2} />

        <KPICard title="High Load Branches"
          value={String(overloaded)}
          change="80% capacity or above"
          color="#fb7185" icon={Activity} index={3} />
      </div>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Branch Network</h3>
            <p>Select a branch to inspect its operational profile</p>
          </div>
          <span className="bi-tag">DEMO NETWORK</span>
        </div>

        <div className="bn-network">
          {branchNetwork.map(branch => (
            <button
              key={branch.id}
              className={`bn-node ${
                selectedId === branch.id ? 'selected' : ''
              }`}
              onClick={() => setSelectedId(branch.id)}
            >
              <MapPin size={24} />

              <strong>{branch.name}</strong>
              <small>{branch.id}</small>

              <span className={`bi-status ${
                getBranchStatus(branch.load).toLowerCase()
              }`}>
                {getBranchStatus(branch.load)}
              </span>

              <div className="bn-load">
                <div style={{
                  width: `${branch.load}%`,
                  background: branch.load >= 90
                    ? '#fb7185'
                    : branch.load >= 80
                    ? '#fbbf24'
                    : '#2dd4bf'
                }} />
              </div>

              <small>{branch.load}% capacity</small>
            </button>
          ))}
        </div>
      </section>

      <div className="bi-chart-grid">

        <section className="bi-card">
          <div className="bi-card-heading">
            <div>
              <h3>Branch Capacity Comparison</h3>
              <p>Operational load across the branch network</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={branchNetwork}>
              <CartesianGrid stroke="#263244"
                strokeDasharray="4 4" vertical={false} />

              <XAxis dataKey="city"
                stroke="#94a3b8" fontSize={11} />

              <YAxis domain={[0,100]}
                stroke="#94a3b8" fontSize={11} />

              <Tooltip contentStyle={{
                background: '#101827',
                border: '1px solid #263244',
                borderRadius: 10
              }} />

              <Bar dataKey="load" name="Capacity (%)"
                radius={[7,7,0,0]}>

                {branchNetwork.map(b => (
                  <Cell key={b.id} fill={
                    b.load >= 90 ? '#fb7185'
                    : b.load >= 80 ? '#fbbf24'
                    : '#2dd4bf'
                  } />
                ))}

              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="bi-card bn-profile">
          <div className="bi-card-heading">
            <div>
              <h3>Selected Branch Profile</h3>
              <p>{selected.id}</p>
            </div>
          </div>

          <h2>{selected.name}</h2>

          <div className="bn-score">
            <strong>{getEfficiencyScore(selected)}</strong>
            <span>/ 100 efficiency score</span>
          </div>

          <div className="bn-profile-grid">
            {[
              ['Staff', selected.staff],
              ['Counters', selected.counters],
              ['Waiting time', `${selected.wait} min`],
              ['Satisfaction', `${selected.satisfaction}%`],
              ['Customer visits', selected.visits],
              ['Capacity', `${selected.load}%`]
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Branch Performance Directory</h3>
            <p>Search, filter and compare branch operations</p>
          </div>
        </div>

        <div className="bn-filters">
          <div className="bn-search">
            <Search size={18} />
            <input
              value={search}
              placeholder="Search branches..."
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select value={filter}
            aria-label="Filter branches"
            onChange={e => setFilter(e.target.value)}>
            {['All','Optimal','High','Critical'].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <select value={sort}
            aria-label="Sort branches"
            onChange={e => setSort(e.target.value)}>
            <option value="load">Sort by capacity</option>
            <option value="wait">Sort by waiting time</option>
            <option value="efficiency">Sort by efficiency</option>
          </select>
        </div>

        <div className="bi-table-scroll">
          <table className="bi-table">
            <thead>
              <tr>
                <th>Branch</th>
                <th>Visits</th>
                <th>Wait</th>
                <th>Capacity</th>
                <th>Efficiency</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {visible.map(b => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.visits.toLocaleString()}</td>
                  <td>{b.wait} min</td>
                  <td>{b.load}%</td>
                  <td>{getEfficiencyScore(b)}/100</td>
                  <td>
                    <span className={`bi-status ${
                      getBranchStatus(b.load).toLowerCase()
                    }`}>
                      {getBranchStatus(b.load)}
                    </span>
                  </td>
                  <td>
                    <button className="bn-view"
                      onClick={() => setSelectedId(b.id)}>
                      Select
                    </button>
                  </td>
                </tr>
              ))}

              {visible.length === 0 && (
                <tr>
                  <td colSpan={7}>No matching branches.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bi-card bi-insights">
        <div className="bi-card-heading">
          <div>
            <h3><Sparkles size={20} /> Customer Redirection Intelligence</h3>
            <p>Alternative services for {selected.name}</p>
          </div>
        </div>

        {alternatives.map(b => (
          <article className="bi-insight" key={b.id}>
            <strong>{b.name}</strong>
            <p>
              Approx. {b.distance} km straight-line distance,
              {' '}{b.wait} min average wait and
              {' '}{b.load}% capacity load.
            </p>
            <small>Potential alternative - verify service availability</small>
          </article>
        ))}

        {alternatives.length === 0 && (
          <article className="bi-insight">
            <strong>No suitable nearby demo branch</strong>
            <p>
              No alternative with spare capacity was found
              within the configured 50 km radius.
              Consider digital services or appointment scheduling.
            </p>
          </article>
        )}

        <article className="bi-insight">
          <strong>Operational recommendation</strong>
          <p>
            {selected.load >= 80
              ? 'Review counter allocation and offer eligible customers digital alternatives.'
              : 'Maintain current capacity and monitor demand patterns.'}
          </p>
        </article>
      </section>

    </div>
  )
}
