import { analyzeSentiment } from './sentimentEngine'
import type { Sentiment } from './sentimentEngine'

export type Feedback = {
  id: string
  branch: string
  service: string
  rating: number
  text: string
  sentiment: Sentiment
  topic: string
}

export type Complaint = {
  id: string
  branch: string
  issue: string
  priority: 'High' | 'Medium' | 'Low'
  status: 'Open' | 'In Progress' | 'Resolved'
}

export type Appointment = {
  id: string
  customer: string
  branch: string
  service: string
  date: string
  time: string
  status: 'Scheduled' | 'Completed' | 'Cancelled'
}

const samples = [
  ['VJA-001', 'Cash Deposit', 5, 'Excellent service and friendly staff'],
  ['HYD-001', 'Loan Services', 2, 'The waiting time was too long'],
  ['GNT-001', 'Cash Withdrawal', 5, 'Very quick and helpful service'],
  ['VSK-001', 'KYC Update', 3, 'Documents were submitted today'],
  ['TPT-001', 'Account Opening', 5, 'Great experience and professional staff'],
  ['HYD-001', 'General Enquiry', 1, 'Poor service and rude staff'],
  ['VJA-001', 'Loan Services', 3, 'The staff explained the loan process'],
  ['GNT-001', 'KYC Update', 5, 'Smooth and excellent experience'],
  ['VSK-001', 'Cash Deposit', 4, 'Good service but a long queue'],
  ['TPT-001', 'Cash Withdrawal', 5, 'Fast and friendly service'],
  ['HYD-001', 'Account Opening', 2, 'Slow service and delayed processing'],
  ['VJA-001', 'General Enquiry', 5, 'Very helpful and professional staff']
] as const

export const initialFeedback: Feedback[] = samples.map((s, i) => {
  const analysis = analyzeSentiment(s[3])

  return {
    id: `FB-${String(i + 1).padStart(3, '0')}`,
    branch: s[0],
    service: s[1],
    rating: s[2],
    text: s[3],
    sentiment: analysis.sentiment,
    topic: analysis.topic
  }
})

export const initialComplaints: Complaint[] = [
  {
    id: 'CMP-001',
    branch: 'HYD-001',
    issue: 'Excessive waiting time',
    priority: 'High',
    status: 'Open'
  },
  {
    id: 'CMP-002',
    branch: 'VSK-001',
    issue: 'KYC documentation confusion',
    priority: 'Medium',
    status: 'In Progress'
  },
  {
    id: 'CMP-003',
    branch: 'VJA-001',
    issue: 'Delayed loan consultation',
    priority: 'Medium',
    status: 'Open'
  },
  {
    id: 'CMP-004',
    branch: 'GNT-001',
    issue: 'Digital banking assistance',
    priority: 'Low',
    status: 'Resolved'
  }
]

export const initialAppointments: Appointment[] = []

export const digitalAlternatives = [
  {
    service: 'Cash Withdrawal',
    alternative: 'ATM / Cardless Withdrawal',
    description: 'Use eligible ATM services instead of waiting at a counter.'
  },
  {
    service: 'Cash Deposit',
    alternative: 'Cash Deposit Machine',
    description: 'Use a supported cash deposit machine where available.'
  },
  {
    service: 'Account Opening',
    alternative: 'Online Account Opening',
    description: 'Start an eligible account application digitally.'
  },
  {
    service: 'Loan Services',
    alternative: 'Online Loan Application',
    description: 'Check eligibility and submit an initial application online.'
  },
  {
    service: 'KYC Update',
    alternative: 'Digital KYC',
    description: 'Complete eligible KYC updates through approved bank channels.'
  },
  {
    service: 'General Enquiry',
    alternative: 'Mobile Banking / Chat Support',
    description: 'Access account information and routine customer support digitally.'
  }
]
