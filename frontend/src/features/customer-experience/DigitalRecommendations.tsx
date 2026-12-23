import { useState } from 'react'
import { Smartphone, ArrowRight } from 'lucide-react'
import { digitalAlternatives } from './customerData'

export default function DigitalRecommendations() {
  const [selected, setSelected] = useState('All Services')

  const alternatives = digitalAlternatives.filter(a =>
    selected === 'All Services' || a.service === selected
  )

  return (
    <section className="bi-card">

      <div className="bi-card-heading">
        <div>
          <h3><Smartphone size={20} /> Digital Banking Alternatives</h3>
          <p>Reduce unnecessary branch visits through suitable digital channels</p>
        </div>
      </div>

      <select value={selected}
        aria-label="Filter digital alternatives"
        onChange={e => setSelected(e.target.value)}>
        <option>All Services</option>
        {digitalAlternatives.map(a => (
          <option key={a.service}>{a.service}</option>
        ))}
      </select>

      <div className="cx-digital-grid">

        {alternatives.map(a => (
          <article className="cx-digital-card" key={a.service}>

            <Smartphone size={23} color="#2dd4bf" />

            <small>{a.service}</small>

            <h4>
              <ArrowRight size={15} />
              {a.alternative}
            </h4>

            <p>{a.description}</p>

          </article>
        ))}

      </div>

      <p className="cx-muted">
        Availability depends on bank policy, customer eligibility
        and supported digital services.
      </p>

    </section>
  )
}
