import { useState } from 'react'
import { motion } from 'framer-motion'

import {
  Star, MessageSquare, Headphones,
  CheckCircle2, Ticket, Sparkles, Send
} from 'lucide-react'

import { useAdminStore } from '../../admin/store/adminStore'
import { useCustomerStore } from '../store/customerStore'
import { useCustomerServices } from '../store/customerServicesStore'

import {
  analyzeSentiment,
  feedbackCategories,
  supportCategories
} from './supportEngine'

import '../CustomerServices.css'

export default function FeedbackSupport() {
  const branches = useAdminStore(s => s.branches)
  const preferred = useCustomerStore(s => s.preferredBranch)

  const feedback = useCustomerServices(s => s.feedback)
  const tickets = useCustomerServices(s => s.tickets)
  const addFeedback = useCustomerServices(s => s.addFeedback)
  const addTicket = useCustomerServices(s => s.addTicket)
  const closeTicket = useCustomerServices(s => s.closeTicket)

  const [branchId, setBranchId] = useState(preferred)
  const [rating, setRating] = useState(5)
  const [category, setCategory] = useState(feedbackCategories[0])
  const [comment, setComment] = useState('')

  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [supportCategory, setSupportCategory] = useState(supportCategories[0])
  const [notice, setNotice] = useState('')

  const activeBranches = branches.filter(b => b.active)

  const average = feedback.length
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : '0.0'

  const open = tickets.filter(t => t.status === 'Open').length

  function submitFeedback() {
    if (!activeBranches.some(b => b.id === branchId)) {
      setNotice('Please select an available branch.')
      return
    }

    if (comment.trim().length < 5) {
      setNotice('Please enter at least five characters of feedback.')
      return
    }

    addFeedback({
      id: crypto.randomUUID(),
      branchId,
      rating,
      category,
      comment: comment.trim(),
      sentiment: analyzeSentiment(rating),
      timestamp: new Date().toISOString()
    })

    setComment('')
    setNotice('Thank you! Your demonstration feedback has been saved.')
  }

  function submitTicket() {
    if (subject.trim().length < 3 || description.trim().length < 10) {
      setNotice('Enter a subject and at least ten characters of description.')
      return
    }

    addTicket({
      id: crypto.randomUUID(),
      subject: subject.trim(),
      description: description.trim(),
      category: supportCategory,
      status: 'Open',
      timestamp: new Date().toISOString()
    })

    setSubject('')
    setDescription('')
    setNotice('Your local demonstration support ticket has been created.')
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
            <Sparkles size={16} /> CUSTOMER EXPERIENCE INTELLIGENCE
          </div>
          <h1>Your voice matters.</h1>
          <p>Help improve the banking experience with meaningful feedback.</p>
        </div>
        <Headphones className="cs-hero-icon" size={75} />
      </motion.section>

      <div className="cs-kpis">
        <div className="cs-card">
          <Star />
          <span>Average Rating</span>
          <strong>{average}/5</strong>
        </div>

        <div className="cs-card">
          <MessageSquare />
          <span>Feedback Submitted</span>
          <strong>{feedback.length}</strong>
        </div>

        <div className="cs-card">
          <Ticket />
          <span>Open Support Tickets</span>
          <strong>{open}</strong>
        </div>
      </div>

      {notice && <div className="cs-notice" role="status">{notice}</div>}

      <div className="cs-two-grid">
        <section className="cs-card">
          <div className="cs-eyebrow">
            <Star size={16} /> RATE YOUR EXPERIENCE
          </div>
          <h2>How was your visit?</h2>

          <form
            className="cs-form"
            onSubmit={e => {
              e.preventDefault()
              submitFeedback()
            }}
          >
            <label>
              Branch
              <select
                value={branchId}
                onChange={e => setBranchId(e.target.value)}
              >
                <option value="">Select a branch</option>
                {activeBranches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>

            <div className="cs-stars">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  type="button"
                  key={n}
                  aria-label={`Rate ${n} stars`}
                  aria-pressed={rating === n}
                  onClick={() => setRating(n)}
                >
                  <Star
                    size={36}
                    fill={n <= rating ? '#fbbf24' : 'transparent'}
                    color={n <= rating ? '#fbbf24' : '#475569'}
                  />
                </button>
              ))}
            </div>

            <div className="cs-rating-label">
              {['', 'Poor', 'Fair', 'Average', 'Good', 'Excellent'][rating]}
            </div>

            <label>
              Feedback category
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {feedbackCategories.map(c => <option key={c}>{c}</option>)}
              </select>
            </label>

            <label>
              Your feedback
              <textarea
                value={comment}
                maxLength={1000}
                placeholder="Describe your banking experience..."
                onChange={e => setComment(e.target.value)}
                required
              />
            </label>

            <button className="cs-primary" type="submit">
              <Send size={17} /> Submit Feedback
            </button>
          </form>
        </section>

        <section className="cs-card">
          <div className="cs-eyebrow">
            <Headphones size={16} /> SUPPORT CENTER
          </div>
          <h2>How can we help?</h2>

          <form
            className="cs-form"
            onSubmit={e => {
              e.preventDefault()
              submitTicket()
            }}
          >
            <label>
              Issue category
              <select
                value={supportCategory}
                onChange={e => setSupportCategory(e.target.value)}
              >
                {supportCategories.map(c => <option key={c}>{c}</option>)}
              </select>
            </label>

            <label>
              Subject
              <input
                value={subject}
                maxLength={100}
                onChange={e => setSubject(e.target.value)}
                placeholder="Briefly describe your issue"
                required
              />
            </label>

            <label>
              Description
              <textarea
                value={description}
                maxLength={1500}
                onChange={e => setDescription(e.target.value)}
                placeholder="Explain the issue in detail..."
                required
              />
            </label>

            <button className="cs-primary" type="submit">
              <Ticket size={17} /> Create Support Ticket
            </button>
          </form>
        </section>
      </div>

      <section className="cs-card">
        <div className="cs-eyebrow">
          <ActivityIcon /> EXPERIENCE ANALYTICS
        </div>
        <h2>Rating distribution</h2>

        <div className="cs-stack">
          {[5, 4, 3, 2, 1].map(n => {
            const count = feedback.filter(f => f.rating === n).length
            const percent = feedback.length
              ? count / feedback.length * 100 : 0

            return (
              <div className="cs-rating-row" key={n}>
                <span>{n} stars</span>
                <div className="cs-progress">
                  <motion.div animate={{ width: `${percent}%` }} />
                </div>
                <strong>{count}</strong>
              </div>
            )
          })}
        </div>
      </section>

      <section className="cs-card">
        <h2>Support ticket history</h2>

        {!tickets.length && <p>No support tickets created yet.</p>}

        <div className="cs-stack">
          {tickets.map(t => (
            <div className="cs-list-row" key={t.id}>
              <Ticket color="#60a5fa" />
              <div className="cs-grow">
                <strong>{t.subject}</strong>
                <small>{t.category} - {t.id.slice(0, 8).toUpperCase()}</small>
                <p>{t.description}</p>
              </div>
              <span className={`cs-tag ${t.status === 'Open' ? 'warning' : ''}`}>
                {t.status}
              </span>

              {t.status === 'Open' && (
                <button
                  className="cs-secondary"
                  onClick={() => {
                    if (window.confirm('Close this support request?')) {
                      closeTicket(t.id)
                    }
                  }}
                >
                  Close
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="cs-card">
        <h2>Your feedback history</h2>

        {!feedback.length && <p>No feedback submitted yet.</p>}

        <div className="cs-stack">
          {feedback.map(f => (
            <div className="cs-list-row" key={f.id}>
              <CheckCircle2 color="#2dd4bf" />
              <div className="cs-grow">
                <strong>
                  {branches.find(b => b.id === f.branchId)?.name ?? f.branchId}
                </strong>
                <small>{f.category} - {f.rating}/5 stars</small>
                <p>{f.comment}</p>
              </div>
              <span className={`cs-tag ${f.sentiment === 'Negative' ? 'danger' : ''}`}>
                {f.sentiment}
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="cs-muted">
        Feedback sentiment is derived from star ratings.
        Support requests are stored locally and are not sent to a real bank.
        Do not enter sensitive banking information.
      </p>
    </div>
  )
}

function ActivityIcon() {
  return <MessageSquare size={16} />
}
