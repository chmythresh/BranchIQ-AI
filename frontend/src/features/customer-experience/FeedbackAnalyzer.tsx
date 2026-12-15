import { useState } from 'react'
import { Sparkles, MessageSquare } from 'lucide-react'

import { branchNetwork } from '../branches/branchEngine'
import { services } from '../queue/queueEngine'
import { analyzeSentiment } from './sentimentEngine'

import type { Feedback } from './customerData'

type Props = {
  onAdd: (feedback: Feedback) => void
}

export default function FeedbackAnalyzer({ onAdd }: Props) {
  const [text, setText] = useState('')
  const [branch, setBranch] = useState('VJA-001')
  const [service, setService] = useState(services[0].name)
  const [rating, setRating] = useState(5)
  const [result, setResult] =
    useState<ReturnType<typeof analyzeSentiment> | null>(null)

  const [saved, setSaved] = useState(false)

  function analyze() {
    if (!text.trim()) return

    setResult(analyzeSentiment(text))
    setSaved(false)
  }

  function saveFeedback() {
    if (!result || saved) return

    onAdd({
      id: `FB-${crypto.randomUUID().slice(0, 8)}`,
      branch,
      service,
      rating,
      text: text.trim(),
      sentiment: result.sentiment,
      topic: result.topic
    })

    setSaved(true)
  }

  return (
    <section className="bi-card">

      <div className="bi-card-heading">
        <div>
          <h3><MessageSquare size={19} /> Feedback Analyzer</h3>
          <p>Classify customer sentiment and identify service issues</p>
        </div>
      </div>

      <div className="cx-form-grid">

        <label>
          Branch
          <select value={branch} onChange={e => {
            setBranch(e.target.value)
            setResult(null)
          }}>
            {branchNetwork.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </label>

        <label>
          Service
          <select value={service} onChange={e => {
            setService(e.target.value)
            setResult(null)
          }}>
            {services.map(s => (
              <option key={s.name}>{s.name}</option>
            ))}
          </select>
        </label>

      </div>

      <label className="cx-label">
        Customer Rating
        <select value={rating} onChange={e => {
          setRating(Number(e.target.value))
          setResult(null)
        }}>
          {[5,4,3,2,1].map(r => (
            <option key={r} value={r}>{r} / 5 Stars</option>
          ))}
        </select>
      </label>

      <textarea
        value={text}
        maxLength={1000}
        placeholder="Enter customer feedback here..."
        onChange={e => {
          setText(e.target.value)
          setResult(null)
          setSaved(false)
        }}
      />

      <button className="bi-export"
        disabled={!text.trim()}
        onClick={analyze}>
        <Sparkles size={17} /> Analyze Feedback
      </button>

      {result && (
        <div className="cx-analysis">

          <span className={`cx-status ${result.sentiment.toLowerCase()}`}>
            {result.sentiment}
          </span>

          <h4>{result.topic}</h4>

          <p>{result.recommendation}</p>

          <small>
            Positive keywords: {result.positive} |
            Negative keywords: {result.negative}
          </small>

          <button className="cx-button"
            disabled={saved}
            onClick={saveFeedback}>
            {saved ? 'Feedback Saved' : 'Save Feedback'}
          </button>

        </div>
      )}

    </section>
  )
}
