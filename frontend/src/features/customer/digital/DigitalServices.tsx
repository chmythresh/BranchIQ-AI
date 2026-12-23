import { useState } from 'react'
import { motion } from 'framer-motion'
import { jsPDF } from 'jspdf'

import {
  Smartphone, Clock, Activity, Search,
  ArrowRight, ShieldCheck, Download,
  CheckCircle2, Sparkles, X
} from 'lucide-react'

import {
  digitalServices
} from './digitalEngine'

import type { DigitalService } from './digitalEngine'
import { useCustomerServices } from '../store/customerServicesStore'

import '../CustomerServices.css'

export default function DigitalServices() {
  const activities = useCustomerServices(s => s.activities)
  const addActivity = useCustomerServices(s => s.addActivity)

  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<DigitalService | null>(null)
  const [notice, setNotice] = useState('')

  const saved = activities.reduce((sum, a) => sum + a.minutesSaved, 0)

  const visible = digitalServices.filter(s =>
    (category === 'All' || s.category === category) &&
    `${s.name} ${s.description}`.toLowerCase().includes(query.toLowerCase())
  )

  function completeDemo() {
    if (!selected) return

    addActivity({
      id: crypto.randomUUID(),
      service: selected.name,
      timestamp: new Date().toISOString(),
      minutesSaved: selected.minutes
    })

    setNotice(`${selected.name} demonstration completed.`)
    setSelected(null)
  }

  function downloadStatement() {
    const pdf = new jsPDF()

    pdf.setFontSize(22)
    pdf.text('BranchIQ AI', 20, 25)

    pdf.setFontSize(14)
    pdf.text('SYNTHETIC ACCOUNT STATEMENT', 20, 40)

    pdf.setFontSize(11)

    const lines = [
      'Demonstration only - not a real bank statement.',
      'Account: DEMO-0001',
      `Generated: ${new Date().toLocaleDateString('en-IN')}`,
      '',
      'Opening balance: INR 25,000',
      'Sample credit: INR 5,000',
      'Sample debit: INR 1,200',
      'Closing balance: INR 28,800',
      '',
      'All values are fictional.'
    ]

    lines.forEach((line, i) => {
      pdf.text(line, 20, 55 + i * 9)
    })

    pdf.save('BranchIQ-Sample-Statement.pdf')
  }

  return (
    <div className="cs-root">
      <motion.section
        className="cs-hero"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="cs-eyebrow">
            <Sparkles size={16} /> DIGITAL BANKING INTELLIGENCE
          </div>
          <h1>Skip the queue. Go digital.</h1>
          <p>Explore convenient alternatives to physical branch visits.</p>
        </div>
        <Smartphone className="cs-hero-icon" size={75} />
      </motion.section>

      <div className="cs-kpis">
        <div className="cs-card">
          <Smartphone />
          <span>Available Services</span>
          <strong>{digitalServices.length}</strong>
        </div>

        <div className="cs-card">
          <Clock />
          <span>Potential Time Saved</span>
          <strong>{saved} min</strong>
        </div>

        <div className="cs-card">
          <Activity />
          <span>Demo Activities</span>
          <strong>{activities.length}</strong>
        </div>
      </div>

      {notice && <div className="cs-notice">{notice}</div>}

      <section className="cs-card">
        <div className="cs-toolbar">
          <div className="cs-search">
            <Search size={19} />
            <input
              placeholder="Search digital services..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {['All', 'Payments', 'Account', 'Cards'].map(c =>
              <option key={c}>{c}</option>
            )}
          </select>
        </div>
      </section>

      <div className="cs-service-grid">
        {visible.map((service, i) => (
          <motion.section
            className="cs-card cs-service"
            key={service.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * .04 }}
          >
            <div className="cs-icon"><Smartphone size={25} /></div>
            <span className="cs-tag">{service.category}</span>
            <h2>{service.name}</h2>
            <p>{service.description}</p>
            <div className="cs-saving">
              <Clock size={17} />
              Potential saving: {service.minutes} min
            </div>
            <button
              className="cs-primary"
              onClick={() => setSelected(service)}
            >
              Explore Service <ArrowRight size={17} />
            </button>
          </motion.section>
        ))}
      </div>

      {!visible.length && (
        <div className="cs-card">No matching services found.</div>
      )}

      {selected && (
        <section className="cs-card cs-detail">
          <div className="cs-toolbar">
            <h2>{selected.name}</h2>
            <button
              className="cs-secondary"
              onClick={() => setSelected(null)}
              aria-label="Close service details"
            >
              <X size={19} />
            </button>
          </div>

          <p>{selected.description}</p>

          <div className="cs-stack">
            {selected.instructions.map((step, i) => (
              <div className="cs-list-row" key={step}>
                <div className="cs-icon">{i + 1}</div>
                <span>{step}</span>
              </div>
            ))}
          </div>

          <div className="cs-notice">
            This is a demonstration. No real banking transaction
            will be performed.
          </div>

          <div className="cs-actions">
            {selected.id === 'statement' && (
              <button
                className="cs-secondary"
                onClick={downloadStatement}
              >
                <Download size={17} /> Download Sample PDF
              </button>
            )}

            <button className="cs-primary" onClick={completeDemo}>
              <CheckCircle2 size={18} /> Complete Demo
            </button>
          </div>
        </section>
      )}

      <section className="cs-card">
        <div className="cs-eyebrow">
          <Activity size={16} /> DIGITAL ACTIVITY HISTORY
        </div>

        <h2>Your digital journey</h2>

        {!activities.length && <p>No digital activities yet.</p>}

        <div className="cs-stack">
          {activities.map(a => (
            <div className="cs-list-row" key={a.id}>
              <CheckCircle2 color="#2dd4bf" />
              <div className="cs-grow">
                <strong>{a.service}</strong>
                <small>{new Date(a.timestamp).toLocaleString('en-IN')}</small>
              </div>
              <span className="cs-tag">{a.minutesSaved} min potential saving</span>
            </div>
          ))}
        </div>
      </section>

      <section className="cs-card cs-security">
        <ShieldCheck size={30} />
        <div>
          <h2>Secure digital banking</h2>
          <p>
            Never share your OTP, PIN or banking credentials.
            All activities and time savings here are illustrative.
          </p>
        </div>
      </section>
    </div>
  )
}
