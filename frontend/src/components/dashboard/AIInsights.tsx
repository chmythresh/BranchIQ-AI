import { Sparkles, ArrowUpRight } from 'lucide-react'
import { insights } from '../../data/dashboardData'

export default function AIInsights() {
  return (
    <section className="bi-card bi-insights">
      <div className="bi-card-heading">
        <div>
          <h3><Sparkles size={19} /> AI Intelligence</h3>
          <p>Illustrative operational recommendations</p>
        </div>
      </div>

      {insights.map(insight => (
        <article className="bi-insight" key={insight.title}>
          <div className="bi-insight-title">
            <strong>{insight.title}</strong>
            <ArrowUpRight size={16} />
          </div>
          <p>{insight.description}</p>
          <small>{insight.priority}</small>
        </article>
      ))}
    </section>
  )
}
