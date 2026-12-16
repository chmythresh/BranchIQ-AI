import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Building2, Plus, Search, Pencil,
  Power, Download, Users, CheckCircle,
  XCircle, X, MapPin, Layers
} from 'lucide-react'

import { motion } from 'framer-motion'
import { toast, Toaster } from 'sonner'

import KPICard from '../../../components/dashboard/KPICard'
import { useAdminStore } from '../store/adminStore'
import type { AdminBranch } from '../store/adminStore'

import './BranchManagement.css'

const emptyBranch: AdminBranch = {
  id: '',
  name: '',
  city: '',
  lat: 0,
  lng: 0,
  visits: 0,
  wait: 0,
  load: 0,
  staff: 1,
  counters: 1,
  satisfaction: 0,
  active: true
}

export default function BranchManagement() {

  const branches = useAdminStore(s => s.branches)
  const addBranch = useAdminStore(s => s.addBranch)
  const updateBranch = useAdminStore(s => s.updateBranch)
  const toggleBranch = useAdminStore(s => s.toggleBranch)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [loadFilter, setLoadFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState<AdminBranch>(emptyBranch)

  const activeBranches = branches.filter(b => b.active)

  const filtered = branches.filter(b => {
    const query = search.trim().toLowerCase()

    const matchesSearch = `${b.name} ${b.id} ${b.city}`
      .toLowerCase().includes(query)

    const matchesStatus =
      status === 'all' ||
      (status === 'active' && b.active) ||
      (status === 'inactive' && !b.active)

    const matchesLoad =
      loadFilter === 'all' ||
      (loadFilter === 'optimal' && b.load < 80) ||
      (loadFilter === 'high' && b.load >= 80 && b.load < 90) ||
      (loadFilter === 'critical' && b.load >= 90)

    return matchesSearch && matchesStatus && matchesLoad
  })

  const metrics = [
    {
      title: 'Total Branches',
      value: String(branches.length),
      change: 'Registered network',
      icon: Building2,
      color: '#2dd4bf'
    },
    {
      title: 'Active Branches',
      value: String(activeBranches.length),
      change: 'Operational branches',
      icon: CheckCircle,
      color: '#60a5fa'
    },
    {
      title: 'Inactive Branches',
      value: String(branches.length - activeBranches.length),
      change: 'Unavailable branches',
      icon: XCircle,
      color: '#fb7185'
    },
    {
      title: 'Service Counters',
      value: String(activeBranches.reduce(
        (sum, b) => sum + b.counters, 0
      )),
      change: 'Active branch infrastructure',
      icon: Layers,
      color: '#a78bfa'
    }
  ]

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyBranch })
    setShowForm(true)
  }

  function openEdit(branch: AdminBranch) {
    setEditing(branch.id)
    setForm({ ...branch })
    setShowForm(true)
  }

  function saveBranch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const branch = {
      ...form,
      id: form.id.trim().toUpperCase(),
      name: form.name.trim(),
      city: form.city.trim()
    }

    if (!/^[A-Z0-9-]+$/.test(branch.id) ||
        !branch.name || !branch.city) {
      toast.error('Enter valid branch details')
      return
    }

    const validNumbers = [
      branch.staff, branch.counters
    ].every(n => Number.isInteger(n) && n >= 1)

    if (!validNumbers || branch.counters > branch.staff) {
      toast.error('Counters cannot exceed assigned employees')
      return
    }

    const success = editing
      ? updateBranch(editing, branch)
      : addBranch(branch)

    if (!success) {
      toast.error('Branch ID already exists or record is unavailable')
      return
    }

    toast.success(editing
      ? 'Branch updated successfully'
      : 'Branch created successfully'
    )

    setShowForm(false)
  }

  function changeStatus(branch: AdminBranch) {
    const action = branch.active ? 'Deactivate' : 'Activate'

    if (!window.confirm(`${action} ${branch.name}?`)) return

    toggleBranch(branch.id)
    toast.success(`Branch ${branch.active ? 'deactivated' : 'activated'}`)
  }

  function exportCSV() {
    function escapeCSV(value: unknown) {
      let text = String(value)

      if (/^[=+@\-\t\r]/.test(text)) {
        text = "'" + text
      }

      return '"' + text.replace(/"/g, '""') + '"'
    }

    const rows = [
      ['ID', 'Name', 'City', 'Employees', 'Counters', 'Load', 'Status'],
      ...filtered.map(b => [
        b.id, b.name, b.city, b.staff, b.counters,
        b.load, b.active ? 'Active' : 'Inactive'
      ])
    ]

    const csv = rows.map(row =>
      row.map(escapeCSV).join(',')
    ).join('\r\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'branchiq-branch-records.csv'
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Branch records exported')
  }

  return (
    <div className="bm-page">

      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <Building2 size={16} />
            ENTERPRISE NETWORK MANAGEMENT
          </div>

          <h1>Branch Management</h1>

          <p>
            Manage banking branches, workforce capacity
            and operational availability.
          </p>
        </div>

        <div className="bm-actions">
          <button className="bm-secondary" onClick={exportCSV}>
            <Download size={17} /> Export CSV
          </button>

          <button className="bm-primary" onClick={openCreate}>
            <Plus size={18} /> Add Branch
          </button>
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

      <section className="bi-card">

        <div className="ad-section-heading">
          <div>
            <h3>Banking Network Directory</h3>
            <p>{filtered.length} of {branches.length} branches</p>
          </div>
        </div>

        <div className="bm-filters">
          <div className="bm-search">
            <Search size={18} />

            <input
              aria-label="Search branches"
              placeholder="Search branch name, ID or city..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter branch status"
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            aria-label="Filter branch utilization"
            value={loadFilter}
            onChange={e => setLoadFilter(e.target.value)}
          >
            <option value="all">All Load Levels</option>
            <option value="optimal">Optimal</option>
            <option value="high">High Load</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div className="bm-grid">
          {filtered.map((branch, index) => (
            <motion.article
              key={branch.id}
              className={`bm-branch ${!branch.active ? 'inactive' : ''}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.04, 0.3) }}
            >

              <div className="bm-branch-top">
                <div className="bm-icon">
                  <Building2 size={25} />
                </div>

                <span className={
                  `ad-status ${branch.active ? 'optimal' : 'critical'}`
                }>
                  {branch.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h3>{branch.name}</h3>

              <div className="bm-location">
                <MapPin size={14} />
                {branch.city} | {branch.id}
              </div>

              <div className="bm-stats">
                <div>
                  <Users size={17} />
                  <strong>{branch.staff}</strong>
                  <small>Employees</small>
                </div>

                <div>
                  <Layers size={17} />
                  <strong>{branch.counters}</strong>
                  <small>Counters</small>
                </div>
              </div>

              <div className="bm-load-label">
                <span>Recorded Capacity Load</span>
                <strong>{branch.load}%</strong>
              </div>

              <div className="ad-progress">
                <i style={{
                  width: `${Math.min(100, branch.load)}%`,
                  background: branch.load >= 90
                    ? '#fb7185'
                    : branch.load >= 80
                    ? '#fbbf24'
                    : '#2dd4bf'
                }} />
              </div>

              <div className="bm-card-actions">
                <button
                  className="bm-secondary"
                  onClick={() => openEdit(branch)}
                >
                  <Pencil size={15} /> Edit
                </button>

                <button
                  className={branch.active ? 'bm-danger' : 'bm-primary'}
                  onClick={() => changeStatus(branch)}
                >
                  <Power size={15} />
                  {branch.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>

            </motion.article>
          ))}
        </div>

        {!filtered.length && (
          <div className="bm-empty">
            <Search size={35} />
            <h3>No matching branches</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}

      </section>

      {showForm && (
        <div className="bm-overlay">

          <motion.form
            className="bm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bm-form-title"
            onSubmit={saveBranch}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
          >

            <div className="bm-modal-heading">
              <div>
                <h2 id="bm-form-title">
                  {editing ? 'Edit Branch' : 'Create New Branch'}
                </h2>
                <p>Configure branch information and resources.</p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowForm(false)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="bm-form-grid">

              <label>
                Branch ID
                <input
                  required
                  maxLength={25}
                  placeholder="NEL-001"
                  disabled={!!editing}
                  value={form.id}
                  onChange={e => setForm({
                    ...form, id: e.target.value
                  })}
                />
              </label>

              <label>
                Branch Name
                <input
                  required
                  maxLength={100}
                  placeholder="Nellore Central"
                  value={form.name}
                  onChange={e => setForm({
                    ...form, name: e.target.value
                  })}
                />
              </label>

              <label>
                City
                <input
                  required
                  maxLength={80}
                  placeholder="Nellore"
                  value={form.city}
                  onChange={e => setForm({
                    ...form, city: e.target.value
                  })}
                />
              </label>

              <label>
                Employees
                <input
                  type="number"
                  required
                  min="1"
                  max="1000"
                  value={form.staff}
                  onChange={e => setForm({
                    ...form, staff: Number(e.target.value)
                  })}
                />
              </label>

              <label>
                Service Counters
                <input
                  type="number"
                  required
                  min="1"
                  max={form.staff}
                  value={form.counters}
                  onChange={e => setForm({
                    ...form, counters: Number(e.target.value)
                  })}
                />
              </label>

              <label>
                Latitude
                <input
                  type="number"
                  required
                  step="any"
                  min="-90"
                  max="90"
                  value={form.lat}
                  onChange={e => setForm({
                    ...form, lat: Number(e.target.value)
                  })}
                />
              </label>

              <label>
                Longitude
                <input
                  type="number"
                  required
                  step="any"
                  min="-180"
                  max="180"
                  value={form.lng}
                  onChange={e => setForm({
                    ...form, lng: Number(e.target.value)
                  })}
                />
              </label>

            </div>

            <div className="bm-modal-footer">
              <button
                type="button"
                className="bm-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="bm-primary">
                {editing ? 'Save Changes' : 'Create Branch'}
              </button>
            </div>

          </motion.form>

        </div>
      )}

    </div>
  )
}
