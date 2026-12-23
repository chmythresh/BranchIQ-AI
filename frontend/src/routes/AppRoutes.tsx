import CustomerPortal from '../pages/customer/CustomerPortal'
import AdminDashboard from '../pages/admin/AdminDashboard'

import { Routes, Route, Link, Navigate } from 'react-router-dom'
import LandingPage from '../pages/landing/LandingPage'
import Login from '../pages/auth/Login'
import Dashboard from '../pages/dashboard/Dashboard'
import ProtectedRoute from './ProtectedRoute'

function PendingPage({ title }: { title: string }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#080c16] text-white gap-5 p-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-slate-400">
        This feature will be enabled with backend integration.
      </p>
      <Link to="/login" className="text-teal-400">
        Back to login
      </Link>
    </main>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/register"
        element={<PendingPage title="Create your account" />}
      />

      <Route
        path="/forgot-password"
        element={<PendingPage title="Recover your password" />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute role="manager">
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer"
        element={
          <ProtectedRoute role="customer">
            <CustomerPortal />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}


