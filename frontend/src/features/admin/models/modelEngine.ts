import type { DataRow } from '../datasets/datasetEngine'

export type Metrics = {
  mae: number
  rmse: number
  r2: number
  mape: number | null
}

export function trainBaseline(rows: DataRow[]) {
  const data = rows.map(row => ({
    date: row.date,
    x: Number(row.active_counters),
    y: Number(row.customer_visits)
  })).filter(row =>
    row.date &&
    Number.isFinite(row.x) &&
    Number.isFinite(row.y)
  ).sort((a, b) => a.date.localeCompare(b.date))

  if (data.length < 100) {
    throw new Error('At least 100 valid records are required')
  }

  const dates = [...new Set(data.map(row => row.date))]

  if (dates.length < 2) {
    throw new Error('At least two distinct dates are required')
  }

  const cutoff = dates[Math.floor(dates.length * 0.8)]

  const train = data.filter(row => row.date < cutoff)
  const test = data.filter(row => row.date >= cutoff)

  if (train.length < 2 || test.length < 2) {
    throw new Error('Insufficient training or testing records')
  }

  const meanX = train.reduce((s, r) => s + r.x, 0) / train.length
  const meanY = train.reduce((s, r) => s + r.y, 0) / train.length

  const numerator = train.reduce(
    (s, r) => s + (r.x - meanX) * (r.y - meanY), 0
  )

  const denominator = train.reduce(
    (s, r) => s + (r.x - meanX) ** 2, 0
  )

  const slope = denominator ? numerator / denominator : 0
  const intercept = meanY - slope * meanX

  const predictions = test.map((r, i) => ({
    index: i + 1,
    actual: r.y,
    predicted: Math.max(0, intercept + slope * r.x)
  }))

  const mae = predictions.reduce(
    (s, r) => s + Math.abs(r.actual - r.predicted), 0
  ) / test.length

  const mse = predictions.reduce(
    (s, r) => s + (r.actual - r.predicted) ** 2, 0
  ) / test.length

  const testMean = test.reduce((s, r) => s + r.y, 0) / test.length

  const variance = test.reduce(
    (s, r) => s + (r.y - testMean) ** 2, 0
  )

  const nonZero = predictions.filter(r => r.actual !== 0)

  const mape = nonZero.length
    ? nonZero.reduce(
        (s, r) => s + Math.abs(
          (r.actual - r.predicted) / r.actual
        ), 0
      ) / nonZero.length * 100
    : null

  return {
    metrics: {
      mae,
      rmse: Math.sqrt(mse),
      r2: variance ? 1 - mse * test.length / variance : 0,
      mape
    },
    slope,
    intercept,
    trainingRecords: train.length,
    testingRecords: test.length,
    predictions: predictions.slice(0, 60)
  }
}
