export function analyzeSentiment(rating: number) {
  if (rating >= 4) return 'Positive' as const
  if (rating === 3) return 'Neutral' as const
  return 'Negative' as const
}

export const feedbackCategories = [
  'Waiting Time',
  'Staff Behaviour',
  'Service Quality',
  'Branch Facilities',
  'Digital Experience',
  'Other'
]

export const supportCategories = [
  'Token Booking',
  'Appointment Booking',
  'Queue Tracking',
  'Digital Services',
  'Technical Issue',
  'General Enquiry'
]
