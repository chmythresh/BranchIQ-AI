export const forecastBranches = [
  { id: 'VJA', name: 'Vijayawada Central', demand: 405, counters: 6 },
  { id: 'HYD', name: 'Hyderabad Main', demand: 520, counters: 6 },
  { id: 'GNT', name: 'Guntur City', demand: 260, counters: 5 },
  { id: 'VSK', name: 'Visakhapatnam', demand: 361, counters: 5 },
  { id: 'TPT', name: 'Tirupati Central', demand: 286, counters: 5 }
]

export function generateForecast(branchId: string, days: number) {
  const branch = forecastBranches.find(b => b.id === branchId)
    ?? forecastBranches[0]

  return Array.from({ length: days }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index + 1)

    const weekday = date.getDay()
    const weekend = weekday === 0 ? 0 : weekday === 6 ? 0.65 : 1
    const variation = 1 + Math.sin(index * 1.4) * 0.15

    const predicted = Math.round(
      branch.demand * weekend * variation
    )

    return {
      date: date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      }),
      predicted,
      lower: Math.round(predicted * 0.85),
      upper: Math.round(predicted * 1.15)
    }
  })
}

export function getForecastSummary(branchId: string, days: number) {
  const branch = forecastBranches.find(b => b.id === branchId)
    ?? forecastBranches[0]

  const forecast = generateForecast(branchId, days)

  const total = forecast.reduce(
    (sum, day) => sum + day.predicted, 0
  )

  const peak = Math.max(...forecast.map(day => day.predicted))

  const dailyCounterCapacity = 70
  const capacity = branch.counters * dailyCounterCapacity

  const load = Math.round((peak / capacity) * 100)

  const risk = load >= 100
    ? 'Critical'
    : load >= 85
    ? 'High'
    : load >= 65
    ? 'Moderate'
    : 'Low'

  return {
    total,
    peak,
    average: Math.round(total / days),
    load,
    risk,
    currentCounters: branch.counters,
    recommendedCounters: Math.max(
      1, Math.ceil(peak / (dailyCounterCapacity * 0.85))
    )
  }
}

export function generateHeatmap(branchId: string) {
  const branch = forecastBranches.find(b => b.id === branchId)
    ?? forecastBranches[0]

  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const hours = [9, 10, 11, 12, 13, 14, 15, 16]
  const weights = [0.08, 0.12, 0.17, 0.20, 0.14, 0.13, 0.10, 0.06]

  return weekdays.map((day, d) => ({
    day,
    values: hours.map((hour, h) => ({
      hour,
      visits: Math.round(
        branch.demand * weights[h] * (d === 5 ? 0.65 : 1)
      )
    }))
  }))
}
