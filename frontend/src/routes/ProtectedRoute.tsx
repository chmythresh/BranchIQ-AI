
import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../context/AuthContext'

export default function ProtectedRoute({
  children,
  role
}: {
  children: ReactNode
  role: Role
}) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== role) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
