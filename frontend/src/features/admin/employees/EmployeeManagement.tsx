import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Users, UserPlus, UserCheck, UserX,
  Clock, Search, Pencil, Download,
  X, Building2
} from 'lucide-react'

import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'

import { toast, Toaster } from 'sonner'

import KPICard from '../../../components/dashboard/KPICard'
import { useAdminStore } from '../store/adminStore'
import { useEmployeeStore, departments } from './employeeStore'
import type { Employee } from './employeeStore'

import './EmployeeManagement.css'

export default function EmployeeManagement() {

  const employees = useEmployeeStore(s => s.employees)
  const saveEmployee = useEmployeeStore(s => s.saveEmployee)
  const branches = useAdminStore(s => s.branches)

  const [search, setSearch] = useState('')
  const [branchFilter, setBranchFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<Employee | null>(null)
  const [editing, setEditing] = useState<string | undefined>()

  const active = employees.filter(e => e.status === 'Active').length
  const inactive = employees.filter(e => e.status === 'Inactive').length
  const leave = employees.filter(e => e.status === 'On Leave').length

  const metrics = [
    {
      title: 'Total Employees',
      value: String(employees.length),
      change: 'Registered workforce',
      icon: Users,
      color: '#2dd4bf'
    },
    {
      title: 'Active Employees',
      value: String(active),
      change: 'Available workforce',
      icon: UserCheck,
      color: '#60a5fa'
    },
    {
      title: 'On Leave',
      value: String(leave),
      change: 'Temporarily unavailable',
      icon: Clock,
      color: '#fbbf24'
    },
    {
      title: 'Inactive Employees',
      value: String(inactive),
      change: 'Inactive staff records',
      icon: UserX,
      color: '#fb7185'
    }
  ]

  const filtered = employees.filter(e =>
    `${e.name} ${e.id} ${e.email}`
      .toLowerCase().includes(search.toLowerCase().trim()) &&
    (branchFilter === 'all' || e.branchId === branchFilter) &&
    (statusFilter === 'all' || e.status === statusFilter) &&
    (departmentFilter === 'all' || e.department === departmentFilter)
  )

  const pageSize = 10
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)

  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const departmentData = departments.map(department => ({
    department,
    employees: employees.filter(e =>
      e.department === department && e.status === 'Active'
    ).length
  }))

  function openCreate() {
    setEditing(undefined)

    setForm({
      id: `EMP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      name: '',
      email: '',
      branchId: branches.find(b => b.active)?.id || '',
      department: departments[0],
      shift: '09:00 - 17:00',
      status: 'Active'
    })
  }

  function openEdit(employee: Employee) {
    setEditing(employee.id)
    setForm({ ...employee })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form) return

    const employee = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase()
    }

    if (!employee.name || !employee.email) {
      toast.error('Enter valid employee details')
      return
    }

    const error = saveEmployee(employee, editing)

    if (error) {
      toast.error(error)
      return
    }

    toast.success(editing
      ? 'Employee updated successfully'
      : 'Employee created successfully'
    )

    setForm(null)
  }

  function exportCSV() {
    function escapeCSV(value: string) {
      const safe = /^[=+@\-\t\r]/.test(value)
        ? "'" + value : value

      return '"' + safe.replace(/"/g, '""') + '"'
    }

    const rows = [
      ['ID', 'Name', 'Email', 'Branch', 'Department', 'Shift', 'Status'],
      ...filtered.map(e => [
        e.id, e.name, e.email, e.branchId,
        e.department, e.shift, e.status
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
    link.download = 'branchiq-employees.csv'
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 1000)

    toast.success('Employee records exported')
  }

  return (
    <div className="em-page">

      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <Users size={16} />
            ENTERPRISE WORKFORCE MANAGEMENT
          </div>

          <h1>Employee Management</h1>

          <p>
            Manage workforce records, departments,
            branch assignments and staff availability.
          </p>
        </div>

        <div className="bm-actions">
          <button className="bm-secondary" onClick={exportCSV}>
            <Download size={17} /> Export CSV
          </button>

          <button className="bm-primary" onClick={openCreate}>
            <UserPlus size={18} /> Add Employee
          </button>
        </div>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title} {...metric} index={index} />
        ))}
      </div>

      <div className="em-analytics">

        <section className="bi-card">
          <h3>Department Distribution</h3>
          <p className="em-description">
            Active employees across banking departments
          </p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={departmentData} layout="vertical">
              <CartesianGrid
                stroke="#263244"
                strokeDasharray="3 3"
                horizontal={false}
              />

              <XAxis type="number" allowDecimals={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }} />

              <YAxis type="category" dataKey="department"
                width={115}
                tick={{ fill: '#94a3b8', fontSize: 10 }} />

              <Tooltip
                cursor={{ fill: '#ffffff08' }}
                contentStyle={{
                  background: '#111827',
                  border: '1px solid #334155',
                  borderRadius: 10
                }}
              />

              <Bar dataKey="employees" fill="#2dd4bf"
                radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="bi-card">
          <h3>Branch Workforce</h3>

          <p className="em-description">
            Active staff and assigned headcount
          </p>

          <div className="em-branch-list">
            {branches.map(branch => {
              const assigned = employees.filter(e =>
                e.branchId === branch.id &&
                e.status !== 'Inactive'
              ).length

              const available = employees.filter(e =>
                e.branchId === branch.id &&
                e.status === 'Active'
              ).length

              return (
                <div className="em-branch-row" key={branch.id}>
                  <Building2 size={19} />

                  <div>
                    <strong>{branch.name}</strong>
                    <small>{branch.id}</small>
                  </div>

                  <span>{available} / {assigned}</span>
                </div>
              )
            })}
          </div>
        </section>

      </div>

      <section className="bi-card">
        <div className="ad-section-heading">
          <div>
            <h3>Employee Directory</h3>
            <p>{filtered.length} of {employees.length} employees</p>
          </div>
        </div>

        <div className="bm-filters">
          <div className="bm-search">
            <Search size={18} />

            <input
              aria-label="Search employees"
              placeholder="Search name, email or employee ID..."
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <select aria-label="Filter branch"
            value={branchFilter}
            onChange={e => {
              setBranchFilter(e.target.value)
              setPage(1)
            }}>
            <option value="all">All Branches</option>

            {branches.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <select aria-label="Filter department"
            value={departmentFilter}
            onChange={e => {
              setDepartmentFilter(e.target.value)
              setPage(1)
            }}>
            <option value="all">All Departments</option>

            {departments.map(d => (
              <option key={d}>{d}</option>
            ))}
          </select>

          <select aria-label="Filter status"
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}>
            <option value="all">All Status</option>
            <option>Active</option>
            <option>On Leave</option>
            <option>Inactive</option>
          </select>
        </div>

        <div className="bi-table-scroll">
          <table className="bi-table em-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Branch</th>
                <th>Department</th>
                <th>Shift</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {visible.map(employee => (
                <tr key={employee.id}>
                  <td>
                    <div className="em-person">
                      <div className="em-avatar">
                        {employee.name.split(' ')
                          .slice(0, 2)
                          .map(n => n[0])
                          .join('').toUpperCase()}
                      </div>

                      <div>
                        <strong>{employee.name}</strong>
                        <small>{employee.id}</small>
                      </div>
                    </div>
                  </td>

                  <td>{employee.branchId}</td>
                  <td>{employee.department}</td>
                  <td>{employee.shift}</td>

                  <td>
                    <span className={`ad-status ${
                      employee.status === 'Active'
                        ? 'optimal'
                        : employee.status === 'On Leave'
                        ? 'high' : 'critical'
                    }`}>
                      {employee.status}
                    </span>
                  </td>

                  <td>
                    <button className="bm-secondary"
                      onClick={() => openEdit(employee)}>
                      <Pencil size={14} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!filtered.length && (
          <div className="bm-empty">
            <Users size={35} />
            <h3>No matching employees</h3>
          </div>
        )}

        <div className="em-pagination">
          <span>
            Page {currentPage} of {totalPages}
          </span>

          <div>
            <button className="bm-secondary"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}>
              Previous
            </button>

            <button className="bm-secondary"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}>
              Next
            </button>
          </div>
        </div>
      </section>

      {form && (
        <div className="bm-overlay">
          <form className="bm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="em-form-title"
            onSubmit={submit}>

            <div className="bm-modal-heading">
              <div>
                <h2 id="em-form-title">
                  {editing ? 'Edit Employee' : 'Add Employee'}
                </h2>

                <p>Configure employee and workforce information.</p>
              </div>

              <button type="button"
                aria-label="Close form"
                onClick={() => setForm(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="bm-form-grid">
              <label>
                Employee ID
                <input value={form.id} disabled />
              </label>

              <label>
                Full Name
                <input required maxLength={100}
                  value={form.name}
                  onChange={e => setForm({
                    ...form, name: e.target.value
                  })} />
              </label>

              <label>
                Email Address
                <input required type="email"
                  value={form.email}
                  onChange={e => setForm({
                    ...form, email: e.target.value
                  })} />
              </label>

              <label>
                Assigned Branch
                <select required value={form.branchId}
                  onChange={e => setForm({
                    ...form, branchId: e.target.value
                  })}>
                  <option value="">Select Branch</option>

                  {branches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name}{!b.active ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Department
                <select value={form.department}
                  onChange={e => setForm({
                    ...form, department: e.target.value
                  })}>
                  {departments.map(d => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>

              <label>
                Working Shift
                <select value={form.shift}
                  onChange={e => setForm({
                    ...form, shift: e.target.value
                  })}>
                  <option>09:00 - 17:00</option>
                  <option>08:00 - 16:00</option>
                  <option>10:00 - 18:00</option>
                </select>
              </label>

              <label>
                Employment Status
                <select value={form.status}
                  onChange={e => setForm({
                    ...form,
                    status: e.target.value as Employee['status']
                  })}>
                  <option>Active</option>
                  <option>On Leave</option>
                  <option>Inactive</option>
                </select>
              </label>
            </div>

            <div className="bm-modal-footer">
              <button type="button" className="bm-secondary"
                onClick={() => setForm(null)}>
                Cancel
              </button>

              <button type="submit" className="bm-primary">
                {editing ? 'Save Changes' : 'Create Employee'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  )
}
