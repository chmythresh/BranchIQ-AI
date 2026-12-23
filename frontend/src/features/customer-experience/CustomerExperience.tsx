import { useState } from 'react'

import {
  Heart, MessageSquare, AlertCircle,
  CalendarDays, Download, Sparkles
} from 'lucide-react'

import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

import KPICard from '../../components/dashboard/KPICard'
import { branchNetwork } from '../branches/branchEngine'
import { services } from '../queue/queueEngine'

import FeedbackAnalyzer from './FeedbackAnalyzer'
import ComplaintManager from './ComplaintManager'
import AppointmentManager from './AppointmentManager'
import DigitalRecommendations from './DigitalRecommendations'

import {
  initialFeedback,
  initialComplaints,
  initialAppointments
} from './customerData'

import type {
  Feedback, Complaint, Appointment
} from './customerData'

import './CustomerExperience.css'

export default function CustomerExperience() {
  const [feedback, setFeedback] =
    useState<Feedback[]>(initialFeedback)

  const [complaints, setComplaints] =
    useState<Complaint[]>(initialComplaints)

  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments)

  const [branch, setBranch] = useState('All')

  const filtered = feedback.filter(f =>
    branch === 'All' || f.branch === branch
  )

  const satisfaction = filtered.length
    ? Math.round(
        filtered.filter(f => f.rating >= 4).length /
        filtered.length * 100
      )
    : 0

  const openComplaints = complaints.filter(c =>
    c.status !== 'Resolved' &&
    (branch === 'All' || c.branch === branch)
  ).length

  const scheduled = appointments.filter(a =>
    a.status === 'Scheduled' &&
    (branch === 'All' || a.branch === branch)
  ).length

  const sentimentData = [
    {
      name: 'Positive',
      value: filtered.filter(f => f.sentiment === 'Positive').length,
      color: '#2dd4bf'
    },
    {
      name: 'Neutral',
      value: filtered.filter(f => f.sentiment === 'Neutral').length,
      color: '#fbbf24'
    },
    {
      name: 'Negative',
      value: filtered.filter(f => f.sentiment === 'Negative').length,
      color: '#fb7185'
    }
  ]

  const serviceData = services.map(s => {
    const records = filtered.filter(f => f.service === s.name)

    return {
      name: s.name,
      rating: records.length
        ? Number((
            records.reduce((sum, f) => sum + f.rating, 0) /
            records.length
          ).toFixed(1))
        : 0,
      count: records.length
    }
  })

  const lowest = serviceData
    .filter(s => s.count > 0)
    .sort((a, b) => a.rating - b.rating)[0]

  function addFeedback(item: Feedback) {
    setFeedback(previous => [item, ...previous])

    if (item.sentiment === 'Negative' || item.rating <= 2) {
      setComplaints(previous => [
        {
          id: `CMP-${crypto.randomUUID().slice(0, 8)}`,
          branch: item.branch,
          issue: item.topic,
          priority: item.rating <= 2 ? 'High' : 'Medium',
          status: 'Open'
        },
        ...previous
      ])
    }
  }

  function exportFeedback() {
    const escape = (value: unknown) => {
      let text = String(value)

      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text
      }

      return '"' + text.replace(/"/g, '""') + '"'
    }

    const rows = [
      'ID,Branch,Service,Rating,Feedback,Sentiment,Topic',
      ...filtered.map(f =>
        [
          f.id, f.branch, f.service, f.rating,
          f.text, f.sentiment, f.topic
        ].map(escape).join(',')
      )
    ]

    const url = URL.createObjectURL(
      new Blob([rows.join('\n')], {
        type: 'text/csv;charset=utf-8;'
      })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'BranchIQ-Customer-Experience.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="cx-page">

      <div className="bi-hero">

        <div>
          <div className="bi-eyebrow">
            <Heart size={16} />
            CUSTOMER EXPERIENCE INTELLIGENCE
          </div>

          <h1>Customer Experience</h1>

          <p>
            Understand customer sentiment, resolve complaints
            and improve banking services.
          </p>
        </div>

        <button className="bi-export" onClick={exportFeedback}>
          <Download size={17} /> Export Feedback
        </button>

      </div>

      <section className="bi-card cx-filter">

        <div>
          <h3>Experience Analytics</h3>
          <p>Filter KPIs, charts and feedback by branch</p>
        </div>

        <select value={branch}
          aria-label="Analytics branch filter"
          onChange={e => setBranch(e.target.value)}>
          <option value="All">All Branches</option>
          {branchNetwork.map(b => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>

        <span className="bi-tag">DEMO DATA</span>

      </section>

      <div className="bi-kpi-grid">

        <KPICard title="Customer Satisfaction"
          value={filtered.length ? `${satisfaction}%` : 'N/A'}
          change="Ratings of 4 stars or higher"
          color="#2dd4bf" icon={Heart} index={0} />

        <KPICard title="Total Feedback"
          value={String(filtered.length)}
          change="Customer responses"
          color="#60a5fa" icon={MessageSquare} index={1} />

        <KPICard title="Open Complaints"
          value={String(openComplaints)}
          change="Unresolved customer issues"
          color="#fb7185" icon={AlertCircle} index={2} />

        <KPICard title="Appointments"
          value={String(scheduled)}
          change="Scheduled customer visits"
          color="#a78bfa" icon={CalendarDays} index={3} />

      </div>

      <div className="cx-two-column">

        <section className="bi-card">

          <div className="bi-card-heading">
            <div>
              <h3>Sentiment Distribution</h3>
              <p>Keyword-based customer feedback classification</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={sentimentData}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}>
                {sentimentData.map(s => (
                  <Cell key={s.name} fill={s.color} />
                ))}
              </Pie>

              <Tooltip contentStyle={{
                background: '#101827',
                border: '1px solid #334155',
                borderRadius: 10
              }} />
            </PieChart>
          </ResponsiveContainer>

          <div className="cx-legend">
            {sentimentData.map(s => (
              <span key={s.name}>
                <i style={{ background: s.color }} />
                {s.name}: {s.value}
              </span>
            ))}
          </div>

        </section>

        <section className="bi-card">

          <div className="bi-card-heading">
            <div>
              <h3>Service Satisfaction</h3>
              <p>Average customer rating by banking service</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={serviceData.filter(s => s.count > 0)}
              layout="vertical"
              margin={{ left: 10, right: 20 }}>

              <CartesianGrid stroke="#263244"
                strokeDasharray="4 4" />

              <XAxis type="number" domain={[0,5]}
                stroke="#94a3b8" fontSize={11} />

              <YAxis type="category" dataKey="name"
                width={115} stroke="#94a3b8" fontSize={11} />

              <Tooltip contentStyle={{
                background: '#101827',
                border: '1px solid #334155',
                borderRadius: 10
              }} />

              <Bar dataKey="rating"
                name="Average rating"
                radius={[0,6,6,0]}>
                {serviceData.filter(s => s.count > 0).map(s => (
                  <Cell key={s.name}
                    fill={s.rating >= 4
                      ? '#2dd4bf'
                      : s.rating >= 3
                      ? '#a78bfa'
                      : '#fb7185'} />
                ))}
              </Bar>

            </BarChart>
          </ResponsiveContainer>

        </section>

      </div>

      <div className="cx-two-column">

        <FeedbackAnalyzer onAdd={addFeedback} />

        <section className="bi-card bi-insights">

          <div className="bi-card-heading">
            <h3><Sparkles size={20} /> Experience Intelligence</h3>
          </div>

          <article className="bi-insight">
            <strong>Service improvement opportunity</strong>
            <p>
              {lowest
                ? `${lowest.name} has the lowest observed average rating of ${lowest.rating}/5 from ${lowest.count} responses. Review related feedback before making operational changes.`
                : 'No feedback available for this branch.'}
            </p>
          </article>

          <article className="bi-insight">
            <strong>Complaint monitoring</strong>
            <p>
              {openComplaints} unresolved complaints require
              review within the selected branch scope.
            </p>
          </article>

          <article className="bi-insight">
            <strong>Proactive customer support</strong>
            <p>
              Promote suitable digital alternatives and scheduled
              appointments to reduce avoidable branch congestion.
            </p>
          </article>

        </section>

      </div>

      <section className="bi-card">

        <div className="bi-card-heading">
          <div>
            <h3>Customer Feedback History</h3>
            <p>Customer reviews and detected sentiment</p>
          </div>
        </div>

        <div className="bi-table-scroll">
          <table className="bi-table">

            <thead>
              <tr>
                <th>Branch</th>
                <th>Service</th>
                <th>Rating</th>
                <th>Feedback</th>
                <th>Sentiment</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(f => (
                <tr key={f.id}>
                  <td>{f.branch}</td>
                  <td>{f.service}</td>
                  <td>{f.rating}/5</td>
                  <td>{f.text}</td>
                  <td>
                    <span className={`cx-status ${f.sentiment.toLowerCase()}`}>
                      {f.sentiment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </section>

      <ComplaintManager
        complaints={complaints}
        onChange={setComplaints}
      />

      <AppointmentManager
        appointments={appointments}
        onChange={setAppointments}
      />

      <DigitalRecommendations />

    </div>
  )
}
