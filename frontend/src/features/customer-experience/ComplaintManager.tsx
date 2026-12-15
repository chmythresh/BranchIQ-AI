import { useState } from 'react'
import { branchNetwork } from '../branches/branchEngine'
import type { Complaint } from './customerData'

type Props = {
  complaints: Complaint[]
  onChange: (complaints: Complaint[]) => void
}

export default function ComplaintManager({
  complaints, onChange
}: Props) {
  const [issue, setIssue] = useState('')
  const [branch, setBranch] = useState('VJA-001')
  const [priority, setPriority] =
    useState<Complaint['priority']>('Medium')

  function createComplaint() {
    if (!issue.trim()) return

    onChange([
      {
        id: `CMP-${crypto.randomUUID().slice(0, 8)}`,
        branch,
        issue: issue.trim(),
        priority,
        status: 'Open'
      },
      ...complaints
    ])

    setIssue('')
  }

  return (
    <section className="bi-card">

      <div className="bi-card-heading">
        <div>
          <h3>Complaint Management</h3>
          <p>Track customer issues and resolution progress</p>
        </div>
      </div>

      <div className="cx-form-grid">

        <label>
          Branch
          <select value={branch}
            onChange={e => setBranch(e.target.value)}>
            {branchNetwork.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select value={priority}
            onChange={e =>
              setPriority(e.target.value as Complaint['priority'])
            }>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>

      </div>

      <input value={issue}
        maxLength={250}
        placeholder="Describe customer complaint..."
        onChange={e => setIssue(e.target.value)}
      />

      <button className="bi-export"
        disabled={!issue.trim()}
        onClick={createComplaint}>
        Register Complaint
      </button>

      <div className="bi-table-scroll cx-table">
        <table className="bi-table">

          <thead>
            <tr>
              <th>Complaint</th>
              <th>Branch</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {complaints.map(c => (
              <tr key={c.id}>
                <td>
                  <strong>{c.issue}</strong>
                  <small className="cx-muted">{c.id}</small>
                </td>
                <td>{c.branch}</td>
                <td>
                  <span className={`cx-status ${c.priority.toLowerCase()}`}>
                    {c.priority}
                  </span>
                </td>
                <td>
                  <select value={c.status}
                    aria-label={`Status of ${c.id}`}
                    onChange={e =>
                      onChange(complaints.map(item =>
                        item.id === c.id
                          ? {
                              ...item,
                              status: e.target.value as Complaint['status']
                            }
                          : item
                      ))
                    }>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </section>
  )
}
