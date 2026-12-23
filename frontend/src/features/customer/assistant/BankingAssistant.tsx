import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

import {
  Bot, Sparkles, Send, UserRound, Plus,
  Copy, Check, ShieldCheck, ArrowRight,
  MapPin, Ticket, CalendarDays, Activity,
  MessageSquare, Smartphone
} from 'lucide-react'

import { useAuth } from '../../../context/AuthContext'
import { useCustomerStore } from '../store/customerStore'
import { useAdminStore } from '../../admin/store/adminStore'
import { useGlobalSettings } from '../../admin/settings/globalSettingsStore'

import {
  generateReply,
  suggestedQuestions
} from './assistantEngine'

import type { AssistantAction } from './assistantEngine'
import { useAssistantStore } from './assistantStore'

import './BankingAssistant.css'

export default function BankingAssistant({
  onNavigate
}: {
  onNavigate: (page: string) => void
}) {
  const { user } = useAuth()

  const messages = useAssistantStore(s => s.messages)
  const addMessage = useAssistantStore(s => s.addMessage)
  const clearChat = useAssistantStore(s => s.clearChat)

  const tokens = useCustomerStore(s => s.tokens)
  const appointments = useCustomerStore(s => s.appointments)
  const setPreferred = useCustomerStore(s => s.setPreferredBranch)

  const branches = useAdminStore(s => s.branches)
  const config = useGlobalSettings(s => s.configuration)

  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [copied, setCopied] = useState('')
  const [notice, setNotice] = useState('')

  const bottomRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | null>(null)
  const busy = useRef(false)

  const customerName = user?.name ?? 'Customer'

  const activeTokens = tokens.filter(t =>
    t.status === 'Waiting' || t.status === 'Serving'
  ).length

  const upcoming = appointments.filter(a =>
    a.status === 'Booked' &&
    new Date(`${a.date}T${a.time}`).getTime() > Date.now()
  ).length

  const activeBranches = branches.filter(b => b.active).length

  const disabled =
    !config.copilotEnabled || config.maintenanceMode

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    })
  }, [messages, typing])

  useEffect(() => {
    return () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current)
      }
    }
  }, [])

  function send(question: string) {
    const text = question.trim().slice(0, 1000)

    if (!text || busy.current || disabled) return

    busy.current = true

    addMessage({
      id: crypto.randomUUID(),
      role: 'user',
      text,
      timestamp: new Date().toISOString()
    })

    setInput('')
    setTyping(true)

    timer.current = window.setTimeout(() => {
      try {
        const reply = generateReply(text, customerName)

        addMessage({
          id: crypto.randomUUID(),
          role: 'assistant',
          text: reply.text,
          actions: reply.actions,
          timestamp: new Date().toISOString()
        })
      } catch {
        addMessage({
          id: crypto.randomUUID(),
          role: 'assistant',
          text: 'I could not process that request. Please try again.',
          timestamp: new Date().toISOString()
        })
      } finally {
        setTyping(false)
        busy.current = false
        timer.current = null
      }
    }, 850)
  }

  function newChat() {
    if (!window.confirm('Clear this conversation and start a new chat?')) {
      return
    }

    if (timer.current !== null) {
      window.clearTimeout(timer.current)
    }

    timer.current = null
    busy.current = false

    setTyping(false)
    setInput('')
    setNotice('')
    clearChat()
  }

  async function copyResponse(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setNotice('Response copied to clipboard.')
    } catch {
      setNotice('Unable to copy response.')
    }
  }

  function performAction(action: AssistantAction) {
    if (action.branchId) {
      const branch = branches.find(b =>
        b.id === action.branchId && b.active
      )

      if (!branch) {
        setNotice('This branch is no longer available.')
        return
      }

      setPreferred(branch.id)
    }

    onNavigate(action.page)
  }

  const quickActions = [
    {
      label: 'Find a Branch',
      icon: MapPin,
      page: 'Find a Branch'
    },
    {
      label: 'Book Token',
      icon: Ticket,
      page: 'Book Token'
    },
    {
      label: 'Appointments',
      icon: CalendarDays,
      page: 'Appointments'
    },
    {
      label: 'Track Queue',
      icon: Activity,
      page: 'Track Queue'
    },
    {
      label: 'Digital Services',
      icon: Smartphone,
      page: 'Digital Services'
    },
    {
      label: 'Support',
      icon: MessageSquare,
      page: 'Feedback & Support'
    }
  ]

  return (
    <div className="ba-root">

      <motion.section
        className="ba-hero"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="ba-eyebrow">
            <Sparkles size={16} />
            CONVERSATIONAL BANKING INTELLIGENCE
          </div>

          <h1>Bank smarter. Just ask.</h1>

          <p>
            Your personal guide to a seamless banking experience.
          </p>
        </div>

        <div className="ba-hero-icon">
          <Bot size={70} />
        </div>
      </motion.section>

      <div className="ba-kpis">
        <div className="ba-card">
          <MapPin color="#2dd4bf" />
          <span>Connected Branches</span>
          <strong>{activeBranches}</strong>
        </div>

        <div className="ba-card">
          <Ticket color="#60a5fa" />
          <span>Your Active Tokens</span>
          <strong>{activeTokens}</strong>
        </div>

        <div className="ba-card">
          <CalendarDays color="#a78bfa" />
          <span>Upcoming Appointments</span>
          <strong>{upcoming}</strong>
        </div>
      </div>

      <div className="ba-layout">

        <section className="ba-chat">

          <header className="ba-chat-header">
            <div className="ba-avatar">
              <Bot size={29} />
            </div>

            <div className="ba-chat-title">
              <h2>BranchIQ AI Assistant</h2>

              <span className="ba-online">
                <i />
                {disabled ? 'Unavailable' : 'Demo assistant online'}
              </span>
            </div>

            <button
              className="ba-secondary"
              onClick={newChat}
            >
              <Plus size={18} /> New Chat
            </button>
          </header>

          {disabled && (
            <div className="ba-notice">
              Assistant unavailable due to platform configuration
              or maintenance.
            </div>
          )}

          <div className="ba-messages">

            <div className="ba-message assistant">
              <div className="ba-message-avatar">
                <Bot size={22} />
              </div>

              <div className="ba-bubble">
                <span className="ba-author">BranchIQ AI</span>

                <p>
                  Hello, {customerName}! Welcome to your intelligent
                  banking assistant.
                  {'\n\n'}
                  I can help you discover branches, track tokens,
                  manage appointments and explore digital banking
                  alternatives.
                  {'\n\n'}
                  How can I assist you today?
                </p>
              </div>
            </div>

            {messages.map(message => (
              <motion.div
                key={message.id}
                className={`ba-message ${message.role}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="ba-message-avatar">
                  {message.role === 'assistant'
                    ? <Bot size={22} />
                    : <UserRound size={22} />}
                </div>

                <div className="ba-bubble">
                  <span className="ba-author">
                    {message.role === 'assistant'
                      ? 'BranchIQ AI'
                      : customerName}
                  </span>

                  <p>{message.text}</p>

                  {!!message.actions?.length && (
                    <div className="ba-message-actions">
                      {message.actions.map(action => (
                        <button
                          key={action.label}
                          onClick={() => performAction(action)}
                        >
                          {action.label}
                          <ArrowRight size={15} />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="ba-message-footer">
                    <span>
                      {new Date(message.timestamp)
                        .toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                    </span>

                    {message.role === 'assistant' && (
                      <button
                        aria-label="Copy response"
                        title="Copy response"
                        onClick={() =>
                          copyResponse(message.id, message.text)
                        }
                      >
                        {copied === message.id
                          ? <Check size={15} />
                          : <Copy size={15} />}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {typing && (
              <div className="ba-message assistant">
                <div className="ba-message-avatar">
                  <Bot size={22} />
                </div>

                <div className="ba-bubble ba-typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            <div ref={bottomRef} />

          </div>

          <div className="ba-composer">

            {notice && (
              <p className="ba-notice" role="status">{notice}</p>
            )}

            <form onSubmit={e => {
              e.preventDefault()
              send(input)
            }}>
              <Sparkles size={21} />

              <input
                value={input}
                maxLength={1000}
                aria-label="Message banking assistant"
                placeholder="Ask anything about your banking visit..."
                onChange={e => setInput(e.target.value)}
                disabled={disabled}
              />

              <button
                type="submit"
                aria-label="Send message"
                disabled={!input.trim() || typing || disabled}
              >
                <Send size={21} />
              </button>
            </form>

            <p>
              Never share OTPs, passwords, PINs or sensitive
              banking information.
            </p>
          </div>

        </section>

        <aside className="ba-sidebar">

          <section className="ba-card">
            <div className="ba-eyebrow">
              <Sparkles size={15} /> SMART SUGGESTIONS
            </div>

            <h2>Ask me anything</h2>

            <div className="ba-suggestions">
              {suggestedQuestions.map(question => (
                <button
                  key={question}
                  disabled={typing || disabled}
                  onClick={() => send(question)}
                >
                  <span>{question}</span>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          </section>

          <section className="ba-card">
            <div className="ba-eyebrow">
              <Activity size={15} /> QUICK ACTIONS
            </div>

            <h2>Your banking shortcuts</h2>

            <div className="ba-quick-actions">
              {quickActions.map(action => (
                <button
                  key={action.label}
                  onClick={() => onNavigate(action.page)}
                >
                  <action.icon size={23} />
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="ba-privacy">
            <ShieldCheck size={28} />

            <h3>Banking privacy</h3>

            <p>
              This demonstration assistant uses local application
              data. Chat history is stored in your browser.
              No external AI API is connected.
            </p>
          </section>

        </aside>

      </div>

      <p className="ba-disclaimer">
        BranchIQ AI - Rule-based demonstration assistant.
        Not connected to real banking systems.
      </p>

    </div>
  )
}
