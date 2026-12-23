import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Users, UserPlus, ShieldCheck, UserCheck,
  UserX, Search, Pencil, Power, Download,
  X, Shield, RotateCcw
} from 'lucide-react'

import { toast, Toaster } from 'sonner'

import KPICard from '../../../components/dashboard/KPICard'
import { useAdminStore } from '../store/adminStore'
import { useUserStore, permissions } from './userStore'
import type { ManagedUser, UserRole } from './userStore'

import './UserManagement.css'

const roles: UserRole[] = ['Admin', 'Manager', 'Customer']

export default function UserManagement() {
  const users = useUserStore(s => s.users)
  const rolePermissions = useUserStore(s => s.rolePermissions)
  const saveUser = useUserStore(s => s.saveUser)
  const toggleStatus = useUserStore(s => s.toggleStatus)
  const togglePermission = useUserStore(s => s.togglePermission)
  const resetPermissions = useUserStore(s => s.resetPermissions)

  const branches = useAdminStore(s => s.branches)

  const [tab, setTab] = useState<'users' | 'permissions'>('users')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [form, setForm] = useState<ManagedUser | null>(null)

  const editing = !!form && users.some(u => u.id === form.id)

  const metrics = [
    {
      title: 'Total Users',
      value: String(users.length),
      change: 'Registered accounts',
      icon: Users,
      color: '#2dd4bf'
    },
    {
      title: 'Active Accounts',
      value: String(users.filter(u => u.status === 'Active').length),
      change: 'Enabled user records',
      icon: UserCheck,
      color: '#60a5fa'
    },
    {
      title: 'Administrators',
      value: String(users.filter(u => u.role === 'Admin').length),
      change: 'Administrative accounts',
      icon: ShieldCheck,
      color: '#a78bfa'
    },
    {
      title: 'Suspended Accounts',
      value: String(users.filter(u => u.status === 'Suspended').length),
      change: 'Suspended user records',
      icon: UserX,
      color: '#fb7185'
    }
  ]

  const filtered = users.filter(u =>
    `${u.name} ${u.email} ${u.id}`
      .toLowerCase().includes(search.trim().toLowerCase()) &&
    (roleFilter === 'all' || u.role === roleFilter) &&
    (statusFilter === 'all' || u.status === statusFilter)
  )

  function createUser() {
    setForm({
      id: `USR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      name: '',
      email: '',
      role: 'Customer',
      branchId: '',
      status: 'Active',
      createdAt: new Date().toISOString()
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form) return

    const user = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      branchId: form.role === 'Manager' ? form.branchId : ''
    }

    if (!user.name || !user.email) {
      toast.error('Enter valid account information')
      return
    }

    const error = saveUser(user)

    if (error) {
      toast.error(error)
      return
    }

    toast.success(editing ? 'User updated' : 'User created')
    setForm(null)
  }

  function changeStatus(user: ManagedUser) {
    const action = user.status === 'Active'
      ? 'Suspend' : 'Reactivate'

    if (!window.confirm(`${action} ${user.name}?`)) return

    const error = toggleStatus(user.id)

    if (error) toast.error(error)
    else toast.success('Account status updated')
  }

  function exportCSV() {
    const rows = [
      ['ID', 'Name', 'Email', 'Role', 'Branch', 'Status'],
      ...filtered.map(u => [
        u.id, u.name, u.email, u.role, u.branchId, u.status
      ])
    ]

    const csv = rows.map(row => row.map(value => {
      const safe = /^[=+@\-\t\r]/.test(value)
        ? "'" + value : value

      return '"' + safe.replace(/"/g, '""') + '"'
    }).join(',')).join('\r\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'branchiq-users.csv'
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('User records exported')
  }

  return (
    <div className="um-page">
      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <ShieldCheck size={16} />
            IDENTITY AND ACCESS MANAGEMENT
          </div>

          <h1>User &amp; Role Management</h1>

          <p>
            Manage account records, role assignments
            and enterprise access policies.
          </p>
        </div>

        <div className="bm-actions">
          <button className="bm-secondary" onClick={exportCSV}>
            <Download size={17} /> Export CSV
          </button>

          <button className="bm-primary" onClick={createUser}>
            <UserPlus size={18} /> Create User
          </button>
        </div>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title} {...metric} index={index} />
        ))}
      </div>

      <div className="um-notice">
        <Shield size={19} />
        <span>
          Demo access policies. Account changes and permissions
          are not enforced by the authentication system yet.
        </span>
      </div>

      <div className="um-tabs">
        <button
          className={tab === 'users' ? 'selected' : ''}
          onClick={() => setTab('users')}>
          <Users size={17} /> User Directory
        </button>

        <button
          className={tab === 'permissions' ? 'selected' : ''}
          onClick={() => setTab('permissions')}>
          <ShieldCheck size={17} /> Role Permissions
        </button>
      </div>

      {tab === 'users' ? (
        <>
          <div className="um-role-grid">
            {roles.map(role => (
              <article className="um-role-card" key={role}>
                <ShieldCheck size={24} />
                <h3>{role}</h3>
                <strong>{users.filter(u => u.role === role).length}</strong>
                <small>{rolePermissions[role].length} configured permissions</small>
              </article>
            ))}
          </div>

          <section className="bi-card">
            <div className="ad-section-heading">
              <div>
                <h3>User Directory</h3>
                <p>{filtered.length} of {users.length} accounts</p>
              </div>
            </div>

            <div className="bm-filters">
              <div className="bm-search">
                <Search size={18} />
                <input
                  aria-label="Search users"
                  placeholder="Search name, email or user ID..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select aria-label="Filter role"
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}>
                <option value="all">All Roles</option>
                {roles.map(role => (
                  <option key={role}>{role}</option>
                ))}
              </select>

              <select aria-label="Filter status"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option>Active</option>
                <option>Suspended</option>
              </select>
            </div>

            <div className="bi-table-scroll">
              <table className="bi-table um-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Branch</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(user => (
                    <tr key={user.id}>
                      <td>
                        <div className="um-person">
                          <div className="um-avatar">
                            {user.name.slice(0, 2).toUpperCase()}
                          </div>

                          <div>
                            <strong>{user.name}</strong>
                            <small>{user.email}</small>
                            <small>{user.id}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`um-role ${user.role.toLowerCase()}`}>
                          {user.role}
                        </span>
                      </td>

                      <td>{user.branchId || 'Not assigned'}</td>

                      <td>
                        <span className={`ad-status ${
                          user.status === 'Active' ? 'optimal' : 'critical'
                        }`}>
                          {user.status}
                        </span>
                      </td>

                      <td>
                        <div className="bm-actions">
                          <button className="bm-secondary"
                            onClick={() => setForm({ ...user })}>
                            <Pencil size={14} /> Edit
                          </button>

                          <button
                            disabled={user.id === 'USR-001'}
                            className={user.status === 'Active'
                              ? 'bm-danger' : 'bm-primary'}
                            onClick={() => changeStatus(user)}>
                            <Power size={14} />
                            {user.status === 'Active'
                              ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!filtered.length && (
              <div className="bm-empty">
                <Users size={35} />
                <h3>No matching accounts</h3>
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="bi-card">
          <div className="ad-hero">
            <div>
              <h2>Role Permission Matrix</h2>
              <p>Configure demonstration access policies.</p>
            </div>

            <button className="bm-secondary" onClick={() => {
              if (window.confirm('Restore default permissions?')) {
                resetPermissions()
                toast.success('Default permissions restored')
              }
            }}>
              <RotateCcw size={16} /> Reset Defaults
            </button>
          </div>

          <div className="bi-table-scroll">
            <table className="bi-table um-matrix">
              <thead>
                <tr>
                  <th>Permission</th>
                  {roles.map(role => <th key={role}>{role}</th>)}
                </tr>
              </thead>

              <tbody>
                {permissions.map(permission => (
                  <tr key={permission}>
                    <td>{permission}</td>

                    {roles.map(role => (
                      <td key={role}>
                        <input
                          type="checkbox"
                          aria-label={`${role}: ${permission}`}
                          checked={rolePermissions[role].includes(permission)}
                          disabled={role === 'Admin'}
                          onChange={() => togglePermission(role, permission)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {form && (
        <div className="bm-overlay">
          <form className="bm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="um-title"
            onSubmit={submit}>

            <div className="bm-modal-heading">
              <div>
                <h2 id="um-title">
                  {editing ? 'Edit User' : 'Create User'}
                </h2>
                <p>Configure account information and role.</p>
              </div>

              <button type="button" aria-label="Close"
                onClick={() => setForm(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="bm-form-grid">
              <label>
                User ID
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
                Account Role
                <select
                  disabled={form.id === 'USR-001'}
                  value={form.role}
                  onChange={e => setForm({
                    ...form,
                    role: e.target.value as UserRole,
                    branchId: ''
                  })}>
                  {roles.map(role => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
              </label>

              {form.role === 'Manager' && (
                <label>
                  Assigned Branch
                  <select required value={form.branchId}
                    onChange={e => setForm({
                      ...form, branchId: e.target.value
                    })}>
                    <option value="">Select Branch</option>
                    {branches.filter(b => b.active).map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </label>
              )}

              <label>
                Account Status
                <select
                  disabled={form.id === 'USR-001'}
                  value={form.status}
                  onChange={e => setForm({
                    ...form,
                    status: e.target.value as ManagedUser['status']
                  })}>
                  <option>Active</option>
                  <option>Suspended</option>
                </select>
              </label>
            </div>

            <div className="bm-modal-footer">
              <button type="button" className="bm-secondary"
                onClick={() => setForm(null)}>
                Cancel
              </button>

              <button type="submit" className="bm-primary">
                {editing ? 'Save Changes' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
