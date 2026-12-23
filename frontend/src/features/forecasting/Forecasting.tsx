import { useMemo, useState } from 'react'
import {
  Area, Line, ComposedChart,
  CartesianGrid, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  TrendingUp, Users, AlertTriangle,
  Building2, Sparkles, Download
} from 'lucide-react'

import KPICard from '../../components/dashboard/KPICard'

import {
  forecastBranches,
  generateForecast,
  getForecastSummary,
  generateHeatmap
} from './forecastEngine'

import './Forecasting.css'

export default function Forecasting() {
  const [branch, setBranch] = useState('HYD')
  const [days, setDays] = useState(7)

  const forecast = useMemo(
    () => generateForecast(branch, days),
    [branch, days]
  )

  const summary = getForecastSummary(branch, days)
  const heatmap = generateHeatmap(branch)

  const selected = forecastBranches.find(b => b.id === branch)

  const riskColor = summary.risk === 'Critical'
    ? '#fb7185'
    : summary.risk === 'Low'
    ? '#2dd4bf'
    : '#fbbf24'

  function downloadForecast() {
    const csv = [
      'Date,Predicted Visits,Lower Scenario,Upper Scenario',
      ...forecast.map(d =>
        `${d.date},${d.predicted},${d.lower},${d.upper}`
      )
    ].join('\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = `BranchIQ-${branch}-${days}day-forecast.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fc-page">
      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <TrendingUp size={16} />
            PREDICTIVE INTELLIGENCE
          </div>
          <h1>Demand Forecasting</h1>
          <p>Anticipate customer demand and optimize branch capacity.</p>
        </div>

        <button className="bi-export" onClick={downloadForecast}>
          <Download size={18} /> Export Forecast
        </button>
      </div>

      <div className="bi-card fc-filters">
        <div>
          <label htmlFor="fc-branch">Select Branch</label>
          <select id="fc-branch" value={branch}
            onChange={e => setBranch(e.target.value)}>
            {forecastBranches.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fc-days">Forecast Horizon</label>
          <select id="fc-days" value={days}
            onChange={e => setDays(Number(e.target.value))}>
            <option value={7}>Next 7 days</option>
            <option value={14}>Next 14 days</option>
            <option value={30}>Next 30 days</option>
          </select>
        </div>

        <span className="bi-tag">SYNTHETIC FORECAST</span>
      </div>

      <div className="bi-kpi-grid">
        <KPICard title="Predicted Visits"
          value={summary.total.toLocaleString('en-IN')}
          change={`Next ${days} days`}
          color="#2dd4bf" icon={Users} index={0} />

        <KPICard title="Peak Daily Demand"
          value={String(summary.peak)}
          change="Estimated customer arrivals"
          color="#60a5fa" icon={TrendingUp} index={1} />

        <KPICard title="Congestion Risk"
          value={summary.risk}
          change={`${summary.load}% peak capacity load`}
          color={riskColor} icon={AlertTriangle} index={2} />

        <KPICard title="Suggested Counters"
          value={String(summary.recommendedCounters)}
          change={`${summary.currentCounters} currently available`}
          color="#a78bfa" icon={Building2} index={3} />
      </div>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Customer Arrival Forecast</h3>
            <p>{selected?.name} - {days} day demand projection</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={forecast}>
            <CartesianGrid stroke="#263244"
              strokeDasharray="4 4" vertical={false} />

            <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} />

            <Tooltip contentStyle={{
              background: '#101827',
              border: '1px solid #263244',
              borderRadius: 10
            }} />

            <Legend />

            <Area dataKey="upper" name="Upper scenario"
              stroke="#a78bfa" fill="#a78bfa"
              fillOpacity={0.10} />

            <Area dataKey="lower" name="Lower scenario"
              stroke="#64748b" fill="#080c16"
              fillOpacity={0.8} />

            <Line type="monotone" dataKey="predicted"
              name="Expected visits" stroke="#2dd4bf"
              strokeWidth={3} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>

        <p className="fc-note">
          Scenario bounds use a fixed illustrative variation of 15%.
          They are not statistical confidence intervals.
        </p>
      </section>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Peak-Hour Demand Heatmap</h3>
            <p>Estimated customer arrivals by hour and weekday</p>
          </div>
        </div>

        <div className="fc-heatmap-scroll">
          <div className="fc-heatmap">
            <div />
            {[9,10,11,12,13,14,15,16].map(h => (
              <span className="fc-hour" key={h}>{h}:00</span>
            ))}

            {heatmap.map(row => (
              <div className="fc-heatmap-row" key={row.day}>
                <span>{row.day}</span>
                {row.values.map(cell => (
                  <div key={cell.hour}
                    title={`${row.day} ${cell.hour}:00 - ${cell.visits} visits`}
                    className={`fc-cell ${
                      cell.visits >= 85 ? 'high' :
                      cell.visits >= 45 ? 'medium' : 'low'
                    }`}>
                    {cell.visits}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="fc-legend">
          <span><i className="low" /> Low</span>
          <span><i className="medium" /> Moderate</span>
          <span><i className="high" /> High</span>
        </div>
      </section>

      <section className="bi-card bi-insights">
        <div className="bi-card-heading">
          <h3><Sparkles size={20} /> Forecast Explanation</h3>
        </div>

        <div className="bi-insight">
          <strong>Demand analysis</strong>
          <p>
            {selected?.name} is projected to receive
            {' '}{summary.total.toLocaleString('en-IN')} visits
            over the next {days} days. The synthetic model uses
            weekday patterns and branch demand assumptions.
          </p>
        </div>

        <div className="bi-insight">
          <strong>Capacity recommendation</strong>
          <p>
            Peak demand is estimated at {summary.peak} customers.
            With an assumed capacity of 70 customers per counter
            per day, approximately {summary.recommendedCounters}
            counters are suggested to target 85% utilization.
          </p>
        </div>

        <div className="bi-insight">
          <strong>Operational action</strong>
          <p>
            {summary.load >= 85
              ? 'Review staff allocation and offer eligible customers digital service alternatives during busy hours.'
              : 'Maintain adequate staffing and monitor changes in customer demand.'}
          </p>
        </div>
      </section>
    </div>
  )
}

