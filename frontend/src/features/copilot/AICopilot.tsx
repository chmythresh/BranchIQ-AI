import { useEffect, useRef, useState } from 'react'

import {
  Bot, Sparkles, Send, Plus,
  Download, ShieldCheck, MessageSquare
} from 'lucide-react'

import { motion } from 'framer-motion'

import { branchNetwork } from '../branches/branchEngine'
import { askCopilot } from './copilotEngine'
import { loadChat, saveChat } from './chatStorage'

import ChatMessage from './ChatMessage'
import SuggestedPrompts from './SuggestedPrompts'

import type { ChatMessage as Message } from './copilotTypes'

import './AICopilot.css'

function currentTime() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function AICopilot() {

  const [messages, setMessages] = useState<Message[]>(loadChat)
  const [input, setInput] = useState('')
  const [branch, setBranch] = useState('VJA-001')
  const [thinking, setThinking] = useState(false)

  const endRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    saveChat(messages)

    endRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    })
  }, [messages, thinking])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  function send(question: string) {

    const text = question.trim()

    if (!text || thinking) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      time: currentTime()
    }

    setMessages(previous => [...previous, userMessage])
    setInput('')
    setThinking(true)

    timerRef.current = window.setTimeout(() => {

      const response = askCopilot(text, branch)

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: response.answer,
        response,
        time: currentTime()
      }

      setMessages(previous => [...previous, assistantMessage])
      setThinking(false)
      timerRef.current = null

    }, 650)
  }

  function newChat() {

    if (messages.length &&
      !window.confirm('Clear the current demo conversation?')) {
      return
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }

    setMessages([])
    setThinking(false)
    setInput('')
  }

  function exportChat() {

    const content = messages.map(message => {

      const response = message.response

      return [
        `[${message.time}] ${message.role.toUpperCase()}`,
        message.text,
        ...(response ? [
          ...response.metrics.map(m => `${m.label}: ${m.value}`),
          ...response.recommendations,
          `Source: ${response.source}`
        ] : [])
      ].join('\n')

    }).join('\n\n--------------------\n\n')

    const blob = new Blob([content], {
      type: 'text/plain;charset=utf-8'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'BranchIQ-Copilot-Conversation.txt'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="cp-page">

      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <Sparkles size={17} />
            CONVERSATIONAL BANKING INTELLIGENCE
          </div>

          <h1>BranchIQ AI Copilot</h1>

          <p>
            Ask questions, explore insights and optimize branch operations.
          </p>
        </div>

        <span className="bi-tag">RULE-BASED DEMO ENGINE</span>
      </div>

      <section className="cp-workspace">

        <aside className="cp-sidebar">

          <div className="cp-brand">
            <div className="cp-brand-icon">
              <Bot size={28} />
            </div>

            <div>
              <strong>BranchIQ Copilot</strong>
              <small>Operations Assistant</small>
            </div>
          </div>

          <button className="cp-new" onClick={newChat}>
            <Plus size={19} /> New Chat
          </button>

          <div className="cp-context">

            <label htmlFor="cp-branch">BRANCH CONTEXT</label>

            <select id="cp-branch"
              value={branch}
              onChange={e => setBranch(e.target.value)}>

              {branchNetwork.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}

            </select>

          </div>

          <div className="cp-capabilities">
            <h4>INTELLIGENCE MODULES</h4>

            {[
              'Branch Analytics',
              'Demand Forecasting',
              'Workforce Planning',
              'Queue Intelligence',
              'Customer Experience',
              'Digital Banking'
            ].map(item => (
              <div key={item}>
                <span className="cp-dot" />
                {item}
              </div>
            ))}
          </div>

          <div className="cp-history">
            <h4>CONVERSATION</h4>

            <MessageSquare size={18} />

            <p>
              {messages.filter(m => m.role === 'user').length}
              {' '}questions in this chat
            </p>
          </div>

          <button className="cp-secondary"
            disabled={!messages.length}
            onClick={exportChat}>
            <Download size={17} /> Export Conversation
          </button>

          <div className="cp-privacy">
            <ShieldCheck size={20} />
            <p>
              Synthetic data only. Do not enter real customer
              account numbers or confidential information.
            </p>
          </div>

        </aside>

        <div className="cp-main">

          <header className="cp-header">

            <div>
              <strong>Banking Intelligence Workspace</strong>
              <small>
                <span className="cp-dot" />
                Demo engine available
              </small>
            </div>

            <span className="cp-model">
              <Sparkles size={14} />
              BranchIQ Engine v1
            </span>

          </header>

          <div className="cp-conversation">

            {!messages.length ? (

              <motion.div className="cp-welcome"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}>

                <div className="cp-welcome-icon">
                  <Bot size={48} />
                </div>

                <h2>How can I help optimize your bank?</h2>

                <p>
                  Explore operational insights, staffing calculations
                  and customer experience recommendations.
                </p>

                <SuggestedPrompts onSelect={send} />

              </motion.div>

            ) : (

              messages.map(message => (
                <ChatMessage
                  key={message.id}
                  message={message}
                />
              ))

            )}

            {thinking && (
              <div className="cp-thinking">
                <Bot size={22} />
                <span>Analyzing operational data</span>
                <i /><i /><i />
              </div>
            )}

            <div ref={endRef} />

          </div>

          <div className="cp-composer">

            <form onSubmit={e => {
              e.preventDefault()
              send(input)
            }}>

              <textarea
                value={input}
                maxLength={2000}
                rows={2}
                placeholder="Ask about your banking operations..."
                aria-label="Ask BranchIQ Copilot"
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    send(input)
                  }
                }}
              />

              <button type="submit"
                aria-label="Send message"
                disabled={!input.trim() || thinking}>
                <Send size={21} />
              </button>

            </form>

            <small>
              BranchIQ Copilot uses synthetic operational data.
              Verify recommendations before making decisions.
            </small>

          </div>

        </div>

      </section>

    </div>
  )
}
