
import { useNavigate } from 'react-router-dom'
import { Landmark, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-[#080c16] text-white p-10">
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-3 text-teal-400">
          <Landmark size={30} />
          <span className="text-2xl font-bold">BranchIQ AI</span>
        </div>

        <button
          className="flex gap-2 items-center border border-slate-700 rounded-xl px-4 py-3"
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          <LogOut size={18} /> Logout
        </button>
      </header>

      <section className="mt-16">
        <p className="text-teal-400 uppercase tracking-widest text-xs">
          {user?.role} workspace
        </p>

        <h1 className="text-4xl font-bold mt-4">
          Welcome, {user?.name}
        </h1>

        <p className="text-slate-400 mt-4">
          Demo authentication successful.
          Your intelligent banking workspace is being developed.
        </p>
      </section>
    </main>
  )
}
