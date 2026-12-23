export const demandData = [
  { day: 'Mon', actual: 1250, predicted: 1320 },
  { day: 'Tue', actual: 1480, predicted: 1420 },
  { day: 'Wed', actual: 1380, predicted: 1450 },
  { day: 'Thu', actual: 1820, predicted: 1750 },
  { day: 'Fri', actual: 2150, predicted: 2200 },
  { day: 'Sat', actual: 1920, predicted: 2050 },
  { day: 'Sun', actual: null, predicted: 980 }
]

export const serviceData = [
  { name: 'Cash Services', value: 38, color: '#2dd4bf' },
  { name: 'Account Services', value: 26, color: '#a78bfa' },
  { name: 'Loan Services', value: 18, color: '#60a5fa' },
  { name: 'KYC Updates', value: 12, color: '#fbbf24' },
  { name: 'Other', value: 6, color: '#fb7185' }
]

export const queueData = [
  { time: '9 AM', waiting: 12 },
  { time: '10 AM', waiting: 28 },
  { time: '11 AM', waiting: 46 },
  { time: '12 PM', waiting: 58 },
  { time: '1 PM', waiting: 35 },
  { time: '2 PM', waiting: 42 },
  { time: '3 PM', waiting: 26 },
  { time: '4 PM', waiting: 15 }
]

export const branches = [
  { name: 'Vijayawada Central', visits: 2840, wait: 12, load: 78, status: 'Optimal' },
  { name: 'Hyderabad Main', visits: 3650, wait: 28, load: 96, status: 'Critical' },
  { name: 'Guntur City', visits: 1820, wait: 8, load: 52, status: 'Optimal' },
  { name: 'Visakhapatnam', visits: 2530, wait: 19, load: 85, status: 'High' },
  { name: 'Tirupati Central', visits: 2005, wait: 10, load: 64, status: 'Optimal' }
]

export const insights = [
  {
    title: 'High branch congestion',
    description: 'Hyderabad Main is operating at 96% capacity. Consider opening two additional service counters.',
    priority: 'Critical'
  },
  {
    title: 'Customer redirection',
    description: 'Guntur City has spare capacity. Offer nearby eligible customers an alternative branch.',
    priority: 'Opportunity'
  },
  {
    title: 'Digital banking adoption',
    description: 'Promote eligible digital services to reduce routine counter visits.',
    priority: 'Recommendation'
  }
]
