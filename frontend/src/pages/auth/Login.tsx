
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Landmark, ArrowLeft, ArrowRight,
  Eye, EyeOff, Mail, LockKeyhole,
  ShieldCheck, Sparkles, Users, Building2
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import type { Role } from '../../context/AuthContext'
import './Auth.css'

export default function Login() {
  const [role, setRole] = useState<Role>('manager')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!login(email, password, role)) {
      setError('Invalid demo credentials. Try the demo account below.')
      return
    }

    navigate(
      role === 'admin' ? '/admin' :
      role === 'customer' ? '/customer' :
      '/dashboard'
    )
  }

  function fillDemo() {
    setEmail(`${role}@branchiq.demo`)
    setPassword('Demo@123')
    setError('')
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <Link to="/" className="auth-brand">
          <Landmark size={30} />
          BranchIQ <span>AI</span>
        </Link>

        <div className="auth-orb">
          <div className="auth-ring ring-a" />
          <div className="auth-ring ring-b" />
          <div className="auth-ring ring-c" />

          <motion.div
            className="auth-core"
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
          >
            <Landmark size={65} strokeWidth={1.2} />
          </motion.div>
        </div>

        <div className="auth-intro">
          <div className="auth-eyebrow">
            <Sparkles size={15} /> INTELLIGENT BANKING
          </div>
          <h1>
            Intelligence starts
            <br />
            <span>with you.</span>
          </h1>
          <p>
            Your gateway to predictive insights,
            smarter operations and exceptional
            banking experiences.
          </p>
        </div>

        <div className="auth-security">
          <ShieldCheck size={18} />
          BranchIQ AI · Demonstration environment
        </div>
      </section>

      <section className="auth-panel">
        <motion.div
          className="auth-form-container"
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link to="/" className="auth-back">
            <ArrowLeft size={16} /> Back to home
          </Link>

          <h2>Welcome back.</h2>
          <p className="auth-subtitle">
            Sign in to your intelligent banking workspace.
          </p>

          <label className="auth-label">Select your workspace</label>

          <div className="role-grid">
            {[
              { id: 'admin', label: 'Admin', icon: ShieldCheck },
              { id: 'manager', label: 'Manager', icon: Building2 },
              { id: 'customer', label: 'Customer', icon: Users }
            ].map(item => (
              <button
                type="button"
                key={item.id}
                className={`role-card ${role === item.id ? 'selected' : ''}`}
                onClick={() => {
                  setRole(item.id as Role)
                  setEmail('')
                  setPassword('')
                  setError('')
                }}
              >
                <item.icon size={22} />
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <label className="auth-label" htmlFor="email">
              Email address
            </label>

            <div className="auth-input">
              <Mail size={19} />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <label className="auth-label" htmlFor="password">
              Password
            </label>

            <div className="auth-input">
              <LockKeyhole size={19} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="auth-options">
              <span>Demo access</span>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button className="auth-submit" type="submit">
              Sign in <ArrowRight size={19} />
            </button>
          </form>

          <button className="demo-button" onClick={fillDemo}>
            <Sparkles size={17} />
            Use demo credentials
          </button>

          <p className="auth-bottom">
            New to BranchIQ? <Link to="/register">Create account</Link>
          </p>
        </motion.div>
      </section>
    </main>
  )
}
