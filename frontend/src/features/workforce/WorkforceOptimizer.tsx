import { useState } from 'react'
import {
  Users, UserPlus, Activity, Target,
  Download, Sparkles, RotateCcw
} from 'lucide-react'

import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'

import KPICard from '../../components/dashboard/KPICard'

import {
  workforceBranches,
  optimizeWorkforce,
  createSchedule
} from './workforceEngine'

import './WorkforceOptimizer.css'

export default function WorkforceOptimizer() {
  const [branchId, setBranchId] = useState('VJA-001')
  const [demand, setDemand] = useState(465)
  const [staff, setStaff] = useState(6)
  const [applied, setApplied] = useState(false)

  const branch = workforceBranches.find(
    b => b.id === branchId
  ) ?? workforceBranches[0]

  const result = optimizeWorkforce(demand, staff)
  const schedule = createSchedule(staff)

  const comparison = [
    {
      name: 'Capacity',
      Current: result.capacity,
      Recommended: result.optimizedCapacity
    },
    {
      name: 'Demand',
      Current: demand,
      Recommended: demand
    }
  ]

  function selectBranch(id: string) {
    const selected = workforceBranches.find(b => b.id === id)

    if (!selected) return

    setBranchId(id)
    setDemand(selected.demand)
    setStaff(selected.staff)
    setApplied(false)
  }

  function exportSchedule() {
    const csv = [
      'Employee ID,Name,Skill,Counter,Shift,Status',
      ...schedule.map(e =>
        `${e.id},${e.name},${e.skill},${e.counter},${e.shift},${e.status}`
      )
    ].join('\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = `BranchIQ-${branchId}-Workforce.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="wf-page">

      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <Users size={16} />
            WORKFORCE INTELLIGENCE
          </div>

          <h1>AI Workforce Optimizer</h1>

          <p>
            Optimize staffing, balance workloads and improve service capacity.
          </p>
        </div>

        <button className="bi-export" onClick={exportSchedule}>
          <Download size={18} /> Export Schedule
        </button>
      </div>

      <section className="bi-card wf-branch-select">
        <div>
          <h3>Select Branch</h3>
          <p>Configure branch workforce requirements</p>
        </div>

        <select value={branchId}
          aria-label="Select branch"
          onChange={e => selectBranch(e.target.value)}>
          {workforceBranches.map(b => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <span className="bi-tag">RULE-BASED SIMULATION</span>
      </section>

      <div className="bi-kpi-grid">

        <KPICard title="Assigned Counter Staff"
          value={String(staff)}
          change={branch.name}
          color="#2dd4bf" icon={Users} index={0} />

        <KPICard title="Recommended Staff"
          value={String(result.required)}
          change="85% target utilization"
          color="#a78bfa" icon={Target} index={1} />

        <KPICard title="Staff Shortage"
          value={String(result.shortage)}
          change={result.shortage > 0
            ? 'Additional staff required'
            : 'Capacity target satisfied'}
          color="#fb7185" icon={UserPlus} index={2} />

        <KPICard title="Capacity Utilization"
          value={`${result.utilization}%`}
          change="Based on predicted demand"
          color="#60a5fa" icon={Activity} index={3} />

      </div>

      <div className="wf-two-column">

        <section className="bi-card">
          <div className="bi-card-heading">
            <div>
              <h3>What-if Staffing Simulation</h3>
              <p>Adjust demand and available workforce</p>
            </div>
          </div>

          <div className="wf-slider-group">
            <label htmlFor="wf-demand">
              Predicted Daily Customers
              <strong>{demand}</strong>
            </label>

            <input id="wf-demand"
              type="range" min={100} max={1000}
              step={5} value={demand}
              onChange={e => {
                setDemand(Number(e.target.value))
                setApplied(false)
              }} />

            <div className="wf-range-labels">
              <span>100 customers</span>
              <span>1,000 customers</span>
            </div>
          </div>

          <div className="wf-slider-group">
            <label htmlFor="wf-staff">
              Available Counter Staff
              <strong>{staff}</strong>
            </label>

            <input id="wf-staff"
              type="range" min={1} max={20}
              value={staff}
              onChange={e => {
                setStaff(Number(e.target.value))
                setApplied(false)
              }} />

            <div className="wf-range-labels">
              <span>1 employee</span>
              <span>20 employees</span>
            </div>
          </div>

          <div className="wf-utilization">
            <div>
              <span>Current Utilization</span>
              <strong>{result.utilization}%</strong>
            </div>

            <div className="wf-progress">
              <div style={{
                width: `${Math.min(100, result.utilization)}%`,
                background: result.utilization > 100
                  ? '#fb7185'
                  : result.utilization > 85
                  ? '#fbbf24'
                  : '#2dd4bf'
              }} />
            </div>
          </div>

          <div className="wf-actions">
            <button className="bi-export"
              onClick={() => {
                setStaff(result.required)
                setApplied(true)
              }}>
              <Sparkles size={17} /> Apply Recommended Staffing
            </button>

            <button className="wf-reset"
              onClick={() => selectBranch(branchId)}>
              <RotateCcw size={17} /> Reset
            </button>
          </div>

          {applied && (
            <div className="wf-success" role="status">
              Recommended staffing applied to the simulation.
            </div>
          )}

        </section>

        <section className="bi-card">
          <div className="bi-card-heading">
            <div>
              <h3>Capacity Optimization</h3>
              <p>Current versus recommended daily capacity</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={comparison}>
              <CartesianGrid stroke="#263244"
                strokeDasharray="4 4" vertical={false} />

              <XAxis dataKey="name"
                stroke="#94a3b8" fontSize={12} />

              <YAxis stroke="#94a3b8" fontSize={11} />

              <Tooltip contentStyle={{
                background: '#101827',
                border: '1px solid #263244',
                borderRadius: 10
              }} />

              <Legend />

              <Bar dataKey="Current"
                fill="#a78bfa" radius={[6,6,0,0]} />

              <Bar dataKey="Recommended"
                fill="#2dd4bf" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

      </div>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Staffing Scenario Analysis</h3>
            <p>Evaluate the proposed operational changes</p>
          </div>
        </div>

        <div className="wf-comparison-grid">
          {[
            ['Daily Service Capacity',
              result.capacity,
              result.optimizedCapacity],
            ['Counter Staff',
              staff,
              result.required],
            ['Capacity Utilization',
              `${result.utilization}%`,
              `${result.optimizedUtilization}%`]
          ].map(([label, current, optimized]) => (
            <div className="wf-comparison-card" key={label}>
              <small>{label}</small>
              <div>
                <span>{current}</span>
                <span className="wf-arrow">→</span>
                <strong>{optimized}</strong>
              </div>
              <p>Current / Recommended</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bi-card">
        <div className="bi-card-heading">
          <div>
            <h3>Employee Allocation Schedule</h3>
            <p>Illustrative counter assignments for {branch.name}</p>
          </div>
          <span className="bi-tag">{staff} STAFF ASSIGNED</span>
        </div>

        <div className="bi-table-scroll">
          <table className="bi-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Employee</th>
                <th>Specialization</th>
                <th>Counter</th>
                <th>Shift</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {schedule.map(employee => (
                <tr key={employee.id}>
                  <td>{employee.id}</td>
                  <td>{employee.name}</td>
                  <td>{employee.skill}</td>
                  <td>Counter {employee.counter}</td>
                  <td>{employee.shift}</td>
                  <td>
                    <span className="wf-assigned">
                      {employee.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bi-card bi-insights">
        <div className="bi-card-heading">
          <h3><Sparkles size={20} /> Workforce Intelligence</h3>
        </div>

        <article className="bi-insight">
          <strong>Staffing recommendation</strong>
          <p>
            {result.shortage > 0
              ? `Allocate ${result.shortage} additional qualified counter staff to achieve the configured utilization target.`
              : 'Current staffing meets the configured capacity target.'}
          </p>
        </article>

        <article className="bi-insight">
          <strong>Capacity analysis</strong>
          <p>
            Predicted demand is {demand} customers per day.
            Recommended capacity is {result.optimizedCapacity}
            {' '}customers per day at approximately
            {' '}{result.optimizedUtilization}% utilization.
          </p>
        </article>

        <article className="bi-insight">
          <strong>Operational constraints</strong>
          <p>
            Verify employee availability, service qualifications,
            physical counters and shift requirements before
            implementing staffing changes.
          </p>
        </article>
      </section>

    </div>
  )
}
