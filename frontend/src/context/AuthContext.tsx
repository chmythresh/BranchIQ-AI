
import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

export type Role = 'admin' | 'manager' | 'customer'

type User = {
  name: string
  email: string
  role: Role
}

type AuthContextType = {
  user: User | null
  login: (email: string, password: string, role: Role) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  function login(email: string, password: string, role: Role) {
    if (email !== `${role}@branchiq.demo` || password !== 'Demo@123') {
      return false
    }

    setUser({
      name: role === 'admin'
        ? 'Administrator'
        : role === 'manager'
        ? 'Branch Manager'
        : 'Demo Customer',
      email,
      role
    })

    return true
  }

  function logout() {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
