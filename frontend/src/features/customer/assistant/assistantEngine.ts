import { useAdminStore } from '../../admin/store/adminStore'
import { useCustomerStore } from '../store/customerStore'
import { useTrackingStore } from '../tracking/trackingStore'
import { useGlobalSettings } from '../../admin/settings/globalSettingsStore'
import { displayToken } from '../tokens/tokenEngine'
import { formatCountdown } from '../tracking/trackingEngine'
import { recommendBranch } from '../branches/branchFinderEngine'

export type AssistantAction = {
  label: string
  page: string
  branchId?: string
}

export type AssistantReply = {
  text: string
  actions?: AssistantAction[]
}

export const suggestedQuestions = [
  'Which branch has the lowest waiting time?',
  'Track my digital token',
  'Show my upcoming appointments',
  'Recommend the best branch',
  'How can I avoid visiting a branch?',
  'What are the banking hours?',
  'How do I update my KYC?',
  'How can I contact support?'
]

export function generateReply(
  question: string,
  customerName: string
): AssistantReply {
  const q = question.toLowerCase().trim()

  const branches = useAdminStore.getState().branches
    .filter(b => b.active && b.counters > 0)

  const customer = useCustomerStore.getState()
  const tracking = useTrackingStore.getState()
  const config = useGlobalSettings.getState().configuration

  const branchName = (id: string) =>
    branches.find(b => b.id === id)?.name ?? id

  const activeTokens = customer.tokens.filter(t =>
    t.status === 'Waiting' || t.status === 'Serving'
  )

  const upcoming = customer.appointments.filter(a =>
    a.status === 'Booked' &&
    new Date(`${a.date}T${a.time}`).getTime() > Date.now()
  ).sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
  )

  if (/otp|password|pin\b|cvv|fraud|scam|security/.test(q)) {
    return {
      text: 'Your banking security comes first.\n\nNever share your OTP, password, PIN, CVV or complete card details with anyone, including this assistant.\n\nFor suspicious transactions, contact your bank through its verified official channels.',
      actions: [
        { label: 'Feedback & Support', page: 'Feedback & Support' }
      ]
    }
  }

  if (/track|queue|my token|token status|my turn/.test(q)) {
    if (!activeTokens.length) {
      const completed = customer.tokens.filter(t =>
        t.status === 'Completed'
      ).length

      return {
        text: `You currently have no active digital tokens. You have ${completed} completed visits in this demo workspace.\n\nWould you like to book a new visit?`,
        actions: [
          { label: 'Book Digital Token', page: 'Book Token' }
        ]
      }
    }

    const details = activeTokens.map(t => {
      const session = tracking.sessions[t.id]

      const estimate = t.status === 'Serving'
        ? session
          ? `Service remaining: ${formatCountdown(session.serviceRemaining)}`
          : 'Service in progress'
        : session
          ? `Estimated wait: ${formatCountdown(session.waitRemaining)}`
          : `Initial estimated wait: ${t.estimatedWait ?? 'Unknown'} min`

      return `${displayToken(t.id)}\n${branchName(t.branchId)} - ${t.service}\nStatus: ${t.status}\n${estimate}`
    }).join('\n\n')

    return {
      text: `You have ${activeTokens.length} active token(s).\n\n${details}\n\nThese are local simulation estimates.`,
      actions: [
        { label: 'Open Queue Tracker', page: 'Track Queue' }
      ]
    }
  }

  if (/appointment|reservation|schedule|reschedule/.test(q)) {
    if (/book|create|schedule|cancel|reschedule/.test(q)) {
      return {
        text: 'You can manage your appointments from the Appointments module.\n\nChoose a branch, banking service, date and available time slot. The scheduling engine can recommend a lower-congestion time.\n\nPlease confirm any booking or cancellation yourself.',
        actions: [
          { label: 'Manage Appointments', page: 'Appointments' }
        ]
      }
    }

    if (!upcoming.length) {
      return {
        text: 'You do not have any upcoming appointments. You can reserve a convenient time using our intelligent scheduling system.',
        actions: [
          { label: 'Book Appointment', page: 'Appointments' }
        ]
      }
    }

    return {
      text: `You have ${upcoming.length} upcoming appointment(s).\n\n` +
        upcoming.map(a =>
          `${a.service}\n${branchName(a.branchId)}\nDate: ${a.date}\nTime: ${a.time}\nStatus: ${a.status}`
        ).join('\n\n'),
      actions: [
        { label: 'View Appointments', page: 'Appointments' }
      ]
    }
  }

  if (/digital|online|avoid visiting|without visiting|upi|transfer/.test(q)) {
    return {
      text: 'You may be able to avoid a physical branch visit by using your bank\'s official digital channels.\n\nCommon digital alternatives:\n- UPI and online fund transfers\n- Account statements\n- Balance enquiries\n- Bill payments\n- Debit card controls\n- Eligible KYC updates\n\nAvailability depends on your actual bank. BranchIQ does not perform real financial transactions.',
      actions: [
        { label: 'Explore Digital Services', page: 'Digital Services' }
      ]
    }
  }

  if (/hours|opening|closing|open time|close time/.test(q)) {
    return {
      text: `Our configured demonstration banking hours are ${config.openingTime} to ${config.closingTime}.\n\nAppointment availability depends on the selected date, branch and existing reservations. Actual bank holidays and operating hours may differ.`,
      actions: [
        { label: 'Check Appointments', page: 'Appointments' }
      ]
    }
  }

  if (/branch|lowest wait|least busy|congestion/.test(q)) {
    const named = branches.find(b =>
      q.includes(b.name.toLowerCase()) ||
      q.includes(b.city.toLowerCase())
    )

    const best = named ?? (
      /lowest|least|shortest|fastest/.test(q)
        ? [...branches].sort((a, b) => a.wait - b.wait)[0]
        : recommendBranch(branches, null)
    )

    if (!best) {
      return {
        text: 'No active branches with service counters are currently available in the demonstration network.'
      }
    }

    return {
      text: `${named ? 'Here is the branch information' : 'Based on the available demonstration data, I recommend'}: ${best.name}.\n\nCity: ${best.city}\nEstimated waiting time: ${best.wait} minutes\nBranch load: ${best.load}%\nCustomer satisfaction: ${best.satisfaction}%\nService counters: ${best.counters}\n\n${named ? 'You can explore this branch or book a visit.' : 'This recommendation does not account for your travel distance.'}`,
      actions: [
        {
          label: 'Book Token Here',
          page: 'Book Token',
          branchId: best.id
        },
        {
          label: 'Schedule Appointment',
          page: 'Appointments',
          branchId: best.id
        },
        {
          label: 'Explore Branches',
          page: 'Find a Branch'
        }
      ]
    }
  }

  if (/kyc|account opening|documents|loan/.test(q)) {
    return {
      text: 'Document requirements depend on the banking service and your bank.\n\nFor KYC or account opening, banks commonly request approved identity and address documents. Loan services may require additional financial documents.\n\nVerify the exact requirements through your bank before visiting. Do not upload sensitive documents into this demo assistant.',
      actions: [
        { label: 'Book Appointment', page: 'Appointments' }
      ]
    }
  }

  if (/book|token|cash deposit|withdrawal/.test(q)) {
    return {
      text: 'You can generate a digital token in three steps:\n\n1. Select your preferred branch.\n2. Choose your banking service.\n3. Review the estimated wait and confirm your token.\n\nAfter booking, use Track Queue to follow your simulated visit.',
      actions: [
        { label: 'Book Digital Token', page: 'Book Token' },
        { label: 'Track Queue', page: 'Track Queue' }
      ]
    }
  }

  if (/support|complaint|feedback|contact|help desk/.test(q)) {
    return {
      text: 'You can share your banking experience or raise a support request through the Feedback & Support module.\n\nFor real banking issues, please use your bank\'s official support channels.',
      actions: [
        { label: 'Open Support', page: 'Feedback & Support' }
      ]
    }
  }

  if (/^(hi|hello|hey|good morning|good evening)[!. ]*$/.test(q)) {
    return {
      text: `Hello, ${customerName}! Welcome to BranchIQ AI.\n\nI can help you find a branch, manage digital tokens, track your queue and explore appointment options. How can I assist you today?`
    }
  }

  return {
    text: 'I can help with branch recommendations, waiting times, digital tokens, appointments, queue tracking and general banking guidance.\n\nI am currently a rule-based demonstration assistant. I cannot access real bank accounts or perform financial transactions.\n\nTry asking: Which branch has the lowest waiting time?',
    actions: [
      { label: 'Find a Branch', page: 'Find a Branch' },
      { label: 'Book a Visit', page: 'Book Token' }
    ]
  }
}
