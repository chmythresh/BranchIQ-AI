import {
  branchNetwork,
  getEfficiencyScore
} from '../branches/branchEngine'

import {
  generateForecast,
  getForecastSummary
} from '../forecasting/forecastEngine'

import {
  optimizeWorkforce,
  workforceBranches
} from '../workforce/workforceEngine'

import {
  initialFeedback,
  initialComplaints
} from '../customer-experience/customerData'

export function generateReport(branchId: string, days: number) {

  const selected = branchNetwork.filter(
    b => branchId === 'all' || b.id === branchId
  )

  const rows = selected.map(branch => {

    const forecast = getForecastSummary(
      branch.id.split('-')[0], days
    )

    const workforce = workforceBranches.find(
      b => b.id === branch.id
    )!

    const staffing = optimizeWorkforce(
      forecast.peak, workforce.staff
    )

    const feedback = initialFeedback.filter(
      f => f.branch === branch.id
    )

    const complaints = initialComplaints.filter(
      c => c.branch === branch.id &&
      c.status !== 'Resolved'
    )

    return {
      id: branch.id,
      name: branch.name,
      city: branch.city,
      visits: branch.visits,
      wait: branch.wait,
      load: branch.load,
      satisfaction: branch.satisfaction,
      efficiency: getEfficiencyScore(branch),
      forecast: forecast.total,
      peak: forecast.peak,
      risk: forecast.risk,
      staff: workforce.staff,
      requiredStaff: staffing.required,
      shortage: staffing.shortage,
      feedback: feedback.length,
      complaints: complaints.length
    }
  })

  const count = rows.length || 1

  const totalVisits = rows.reduce(
    (sum, b) => sum + b.visits, 0
  )

  const averageWait = Number((
    rows.reduce((sum, b) => sum + b.wait, 0) / count
  ).toFixed(1))

  const averageLoad = Number((
    rows.reduce((sum, b) => sum + b.load, 0) / count
  ).toFixed(1))

  const satisfaction = Number((
    rows.reduce((sum, b) => sum + b.satisfaction, 0) / count
  ).toFixed(1))

  const totalForecast = rows.reduce(
    (sum, b) => sum + b.forecast, 0
  )

  const totalShortage = rows.reduce(
    (sum, b) => sum + b.shortage, 0
  )

  const forecasts = selected.map(b =>
    generateForecast(b.id.split('-')[0], days)
  )

  const trend = Array.from({ length: days }, (_, i) => ({
    date: forecasts[0]?.[i]?.date ?? '',
    predicted: forecasts.reduce(
      (sum, f) => sum + f[i].predicted, 0
    )
  }))

  const critical = [...rows].sort(
    (a, b) => b.load - a.load
  )[0]

  const best = [...rows].sort(
    (a, b) => b.efficiency - a.efficiency
  )[0]

  const insights = [
    critical
      ? `${critical.name} has the highest sample capacity load in this selection at ${critical.load}%, with an average waiting time of ${critical.wait} minutes.`
      : 'No branch data available.',

    `The ${days}-day synthetic forecast estimates ${totalForecast.toLocaleString()} customer visits.`,

    `The staffing model recommends ${totalShortage} additional counter staff across the selected branches at peak demand.`,

    best
      ? `${best.name} leads the selected branches with an efficiency score of ${best.efficiency}/100.`
      : 'No efficiency data available.'
  ]

  return {
    generatedAt: new Date().toLocaleString('en-IN'),
    branchId,
    days,
    rows,
    trend,
    insights,
    totalVisits,
    averageWait,
    averageLoad,
    satisfaction,
    totalForecast,
    totalShortage
  }
}

export type ReportData = ReturnType<typeof generateReport>

export type ReportType =
  'Executive Summary' |
  'Branch Performance' |
  'Demand Forecast' |
  'Workforce Analysis' |
  'Customer Experience'

export function getReportTable(
  report: ReportData,
  type: ReportType
): { headers: string[]; rows: (string | number)[][] } {

  switch (type) {

    case 'Demand Forecast':
      return {
        headers: [
          'Branch', 'Predicted Visits',
          'Peak Demand', 'Risk'
        ],
        rows: report.rows.map(b => [
          b.name, b.forecast, b.peak, b.risk
        ])
      }

    case 'Workforce Analysis':
      return {
        headers: [
          'Branch', 'Current Staff',
          'Required Staff', 'Shortage'
        ],
        rows: report.rows.map(b => [
          b.name, b.staff, b.requiredStaff, b.shortage
        ])
      }

    case 'Customer Experience':
      return {
        headers: [
          'Branch', 'Satisfaction (%)',
          'Waiting (min)', 'Feedback', 'Open Complaints'
        ],
        rows: report.rows.map(b => [
          b.name, b.satisfaction, b.wait,
          b.feedback, b.complaints
        ])
      }

    default:
      return {
        headers: [
          'Branch', 'Visits', 'Wait (min)',
          'Load (%)', 'Satisfaction (%)', 'Efficiency'
        ],
        rows: report.rows.map(b => [
          b.name, b.visits, b.wait,
          b.load, b.satisfaction, b.efficiency
        ])
      }
  }
}
