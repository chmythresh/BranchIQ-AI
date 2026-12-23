import { Bot, User, Copy, Check, Database } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'

import type { ChatMessage as Message } from './copilotTypes'

export default function ChatMessage({
  message
}: { message: Message }) {

  const [copied, setCopied] = useState(false)

  const assistant = message.role === 'assistant'
  const response = message.response

  async function copyMessage() {
    const content = response
      ? [
          response.title,
          response.answer,
          ...response.metrics.map(m => `${m.label}: ${m.value}`),
          ...response.recommendations,
          `Source: ${response.source}`
        ].join('\n')
      : message.text

    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <motion.article
      className={`cp-message ${message.role}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >

      <div className="cp-avatar">
        {assistant ? <Bot size={22} /> : <User size={20} />}
      </div>

      <div className="cp-message-content">

        <div className="cp-message-header">
          <strong>{assistant ? 'BranchIQ Copilot' : 'You'}</strong>
          <small>{message.time}</small>
        </div>

        <div className="cp-bubble">

          {response ? (
            <>
              <h3>{response.title}</h3>
              <p>{response.answer}</p>

              {response.metrics.length > 0 && (
                <div className="cp-metrics">
                  {response.metrics.map(metric => (
                    <div key={metric.label} className="cp-metric">
                      <small>{metric.label}</small>
                      <strong>{metric.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              {response.recommendations.length > 0 && (
                <div className="cp-recommendations">
                  <h4>Recommended Actions</h4>
                  <ul>
                    {response.recommendations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="cp-source">
                <Database size={14} />
                <span>{response.source}</span>
              </div>
            </>
          ) : (
            <p>{message.text}</p>
          )}

        </div>

        <button className="cp-copy"
          onClick={copyMessage}
          aria-label="Copy message">
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>

      </div>

    </motion.article>
  )
}
