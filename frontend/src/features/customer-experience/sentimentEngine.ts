export type Sentiment = 'Positive' | 'Neutral' | 'Negative'

const positiveWords = [
  'good', 'great', 'excellent', 'helpful',
  'fast', 'friendly', 'satisfied', 'quick',
  'happy', 'amazing', 'professional', 'smooth'
]

const negativeWords = [
  'bad', 'poor', 'slow', 'rude', 'terrible',
  'worst', 'delay', 'long', 'unhappy',
  'frustrated', 'delayed', 'disappointed'
]

export function analyzeSentiment(text: string) {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? []

  let positive = 0
  let negative = 0

  words.forEach((word, i) => {
    const negated = ['not', 'never', 'no'].includes(words[i - 1])

    if (positiveWords.includes(word)) {
      if (negated) negative++
      else positive++
    }

    if (negativeWords.includes(word)) {
      if (negated) positive++
      else negative++
    }
  })

  const sentiment: Sentiment =
    positive > negative ? 'Positive'
    : negative > positive ? 'Negative'
    : 'Neutral'

  const normalized = text.toLowerCase()

  let topic = 'General Feedback'
  let recommendation = 'Review feedback with the branch service team.'

  if (/wait|queue|delay|slow|long/.test(normalized)) {
    topic = 'Waiting Time'
    recommendation =
      'Review queue congestion, counter capacity and appointment availability.'
  } else if (/staff|rude|friendly|helpful/.test(normalized)) {
    topic = 'Staff Interaction'
    recommendation =
      'Review staff performance and customer service training.'
  } else if (/loan|credit/.test(normalized)) {
    topic = 'Loan Services'
    recommendation =
      'Provide dedicated loan consultation appointments.'
  } else if (/app|online|digital|website/.test(normalized)) {
    topic = 'Digital Banking'
    recommendation =
      'Provide assisted digital banking support.'
  } else if (/kyc|document/.test(normalized)) {
    topic = 'Documentation'
    recommendation =
      'Provide clear document checklists before branch visits.'
  }

  return {
    sentiment,
    positive,
    negative,
    topic,
    recommendation
  }
}
