import {
  branchNetwork,
  getEfficiencyScore,
  recommendBranches
} from '../branches/branchEngine'

import {
  getForecastSummary,
  generateHeatmap
} from '../forecasting/forecastEngine'

import {
  optimizeWorkforce,
  workforceBranches
} from '../workforce/workforceEngine'

import { services } from '../queue/queueEngine'

import {
  initialFeedback,
  initialComplaints,
  digitalAlternatives
} from '../customer-experience/customerData'

import type { CopilotResponse } from './copilotTypes'

export function askCopilot(
  question: string,
  selectedBranch = 'VJA-001'
): CopilotResponse {

  const q = question.toLowerCase().trim()

  const mentioned = branchNetwork.filter(b =>
    q.includes(b.city.toLowerCase()) ||
    q.includes(b.id.toLowerCase())
  )

  const branch = mentioned[0]
    ?? branchNetwork.find(b => b.id === selectedBranch)
    ?? branchNetwork[0]

  const workforce = workforceBranches.find(
    b => b.id === branch.id
  ) ?? workforceBranches[0]

  const forecastId = branch.id.split('-')[0]

  const forecast = getForecastSummary(forecastId, 14)

  if (/compare|comparison|versus|\bvs\b/.test(q)) {

    const a = mentioned[0] ?? branch
    const b = mentioned[1]
      ?? branchNetwork.find(item => item.id !== a.id)!

    return {
      title: `${a.name} vs ${b.name}`,
      answer:
        `${a.name} has an efficiency score of ${getEfficiencyScore(a)}/100, while ${b.name} scores ${getEfficiencyScore(b)}/100.`,
      metrics: [
        { label: `${a.city} waiting`, value: `${a.wait} min` },
        { label: `${b.city} waiting`, value: `${b.wait} min` },
        { label: `${a.city} load`, value: `${a.load}%` },
        { label: `${b.city} load`, value: `${b.load}%` },
        { label: `${a.city} satisfaction`, value: `${a.satisfaction}%` },
        { label: `${b.city} satisfaction`, value: `${b.satisfaction}%` }
      ],
      recommendations: [
        'Prioritize branches with higher waiting times and capacity utilization.',
        'Review staffing and service demand before transferring customers.'
      ],
      source: 'Synthetic branch network and efficiency scoring engine'
    }
  }

  if (/what if|increase|decrease|surge|scenario/.test(q)) {

    const percentage = q.match(/(\d+(?:\.\d+)?)\s*%/)

    const change = percentage
      ? Number(percentage[1])
      : 30

    const direction = /decrease|reduce|drop/.test(q) ? -1 : 1

    const demand = Math.max(
      1,
      Math.round(workforce.demand * (1 + direction * change / 100))
    )

    const result = optimizeWorkforce(demand, workforce.staff)

    return {
      title: 'What-if Demand Simulation',
      answer:
        `For ${branch.name}, a ${change}% ${direction > 0 ? 'increase' : 'decrease'} changes modeled daily demand from ${workforce.demand} to ${demand} customers.`,
      metrics: [
        { label: 'Baseline demand', value: String(workforce.demand) },
        { label: 'Scenario demand', value: String(demand) },
        { label: 'Current staff', value: String(workforce.staff) },
        { label: 'Required staff', value: String(result.required) },
        { label: 'Current utilization', value: `${result.utilization}%` },
        { label: 'Optimized utilization', value: `${result.optimizedUtilization}%` }
      ],
      recommendations: [
        `Allocate ${result.required} counter staff if resources permit.`,
        'Review appointment capacity and digital alternatives.',
        'Validate the scenario against actual customer arrival data.'
      ],
      source: 'Workforce capacity model; 70 customers per staff per day, 85% target utilization'
    }
  }

  if (/staff|employee|workforce|manpower/.test(q)) {

    const match = q.match(
      /([\d,]+)\s*(?:daily\s+)?(?:customers|visitors|visits)/
    )

    const demand = match
      ? Number(match[1].replace(/,/g, ''))
      : workforce.demand

    if (demand < 1 || demand > 1000000) {
      return {
        title: 'Invalid Demand',
        answer: 'Please enter a daily customer demand between 1 and 1,000,000.',
        metrics: [],
        recommendations: [],
        source: 'Input validation'
      }
    }

    const result = optimizeWorkforce(demand, workforce.staff)

    return {
      title: 'Workforce Optimization',
      answer:
        `To serve ${demand.toLocaleString()} customers per day, the capacity model recommends ${result.required} counter staff at an 85% target utilization.`,
      metrics: [
        { label: 'Daily demand', value: demand.toLocaleString() },
        { label: 'Current staff', value: String(workforce.staff) },
        { label: 'Recommended staff', value: String(result.required) },
        { label: 'Staff shortage', value: String(result.shortage) },
        { label: 'Optimized capacity', value: String(result.optimizedCapacity) },
        { label: 'Projected utilization', value: `${result.optimizedUtilization}%` }
      ],
      recommendations: [
        `Review staffing availability at ${branch.name}.`,
        'Allocate employees according to service qualifications.',
        'Monitor actual service durations and employee workload.'
      ],
      source: 'Workforce Optimizer: ceil(demand / (70 x 0.85))'
    }
  }

  if (/forecast|predict|peak|tomorrow|next week|demand/.test(q)) {

    const days = /tomorrow/.test(q) ? 1
      : /next week|7 days/.test(q) ? 7
      : /30 days|month/.test(q) ? 30
      : 14

    const summary = getForecastSummary(forecastId, days)

    const heatmap = generateHeatmap(forecastId)

    const busiest = heatmap.flatMap(day =>
      day.values.map(value => ({
        day: day.day,
        ...value
      }))
    ).sort((a, b) => b.visits - a.visits)[0]

    return {
      title: `${branch.name} Demand Forecast`,
      answer:
        `The ${days}-day synthetic forecast estimates ${summary.total.toLocaleString()} customer visits, with a peak daily demand of ${summary.peak} customers.`,
      metrics: [
        { label: 'Forecast period', value: `${days} days` },
        { label: 'Predicted visits', value: summary.total.toLocaleString() },
        { label: 'Peak daily demand', value: String(summary.peak) },
        { label: 'Average daily demand', value: String(summary.average) },
        { label: 'Peak capacity load', value: `${summary.load}%` },
        { label: 'Risk level', value: summary.risk }
      ],
      recommendations: [
        `The modeled weekly peak hour is around ${busiest.hour}:00.`,
        `Review availability of ${summary.recommendedCounters} staffed counters.`,
        'Encourage appointments outside modeled peak periods.'
      ],
      source: 'Existing synthetic forecasting and heatmap engines'
    }
  }

  if (/complaint|feedback|sentiment|customer experience/.test(q)) {

    const feedback = initialFeedback.filter(
      f => f.branch === branch.id
    )

    const complaints = initialComplaints.filter(
      c => c.branch === branch.id && c.status !== 'Resolved'
    )

    const satisfied = feedback.filter(f => f.rating >= 4).length

    const satisfaction = feedback.length
      ? Math.round(satisfied / feedback.length * 100)
      : 0

    return {
      title: 'Customer Experience Analysis',
      answer:
        `${branch.name} has ${feedback.length} sample feedback records and ${complaints.length} unresolved sample complaints.`,
      metrics: [
        { label: 'Feedback records', value: String(feedback.length) },
        { label: 'Sample satisfaction', value: `${satisfaction}%` },
        { label: 'Negative feedback', value: String(feedback.filter(f => f.sentiment === 'Negative').length) },
        { label: 'Open complaints', value: String(complaints.length) }
      ],
      recommendations: complaints.length
        ? complaints.map(c => `Review ${c.issue} (${c.priority} priority).`)
        : ['Continue monitoring customer feedback.'],
      source: 'Initial synthetic customer feedback and complaint dataset'
    }
  }

  if (/digital|online|alternative|mobile banking|atm/.test(q)) {

    const matched = digitalAlternatives.filter(
      a => q.includes(a.service.toLowerCase())
    )

    const alternatives = matched.length
      ? matched
      : digitalAlternatives

    return {
      title: 'Digital Banking Recommendations',
      answer:
        'Eligible customers may avoid unnecessary branch visits through supported self-service and digital banking channels.',
      metrics: [],
      recommendations: alternatives.map(
        a => `${a.service}: ${a.alternative}. ${a.description}`
      ),
      source: 'Digital service recommendation catalog; subject to bank eligibility and availability'
    }
  }

  if (/queue|waiting|wait|bottleneck|congestion/.test(q)) {

    const longest = [...services].sort(
      (a, b) => b.minutes - a.minutes
    )[0]

    const alternatives = recommendBranches(branch)

    return {
      title: 'Queue and Congestion Intelligence',
      answer:
        `${branch.name} has a sample average waiting time of ${branch.wait} minutes and ${branch.load}% capacity utilization. ${longest.name} has the longest modeled service duration.`,
      metrics: [
        { label: 'Average waiting', value: `${branch.wait} min` },
        { label: 'Capacity load', value: `${branch.load}%` },
        { label: 'Service counters', value: String(branch.counters) },
        { label: 'Longest service', value: `${longest.minutes} min` }
      ],
      recommendations: [
        'Separate long-duration consultations from routine cash services.',
        'Review peak-hour staffing and appointment availability.',
        ...alternatives.map(
          b => `Consider ${b.name}, approximately ${b.distance} km away in straight-line distance, if suitable.`
        )
      ],
      source: 'Synthetic branch metrics, queue service durations and branch redirection engine'
    }
  }

  if (/highest|best|satisfaction|efficient/.test(q)) {

    const best = [...branchNetwork].sort(
      (a, b) => b.satisfaction - a.satisfaction
    )[0]

    return {
      title: 'Customer Satisfaction Leader',
      answer:
        `${best.name} has the highest satisfaction score in the synthetic branch network.`,
      metrics: [
        { label: 'Satisfaction', value: `${best.satisfaction}%` },
        { label: 'Average waiting', value: `${best.wait} min` },
        { label: 'Capacity load', value: `${best.load}%` },
        { label: 'Efficiency score', value: `${getEfficiencyScore(best)}/100` }
      ],
      recommendations: [
        'Study this branch as a potential operational benchmark.',
        'Validate performance using larger real-world datasets.'
      ],
      source: 'Synthetic branch network'
    }
  }

  if (/overload|critical|attention|risk|worst/.test(q)) {

    const highest = [...branchNetwork].sort(
      (a, b) => b.load - a.load
    )[0]

    return {
      title: 'Branch Risk Assessment',
      answer:
        `${highest.name} has the highest recorded capacity utilization in the sample branch network and should be reviewed first.`,
      metrics: [
        { label: 'Capacity utilization', value: `${highest.load}%` },
        { label: 'Average waiting', value: `${highest.wait} min` },
        { label: 'Customer satisfaction', value: `${highest.satisfaction}%` },
        { label: 'Service counters', value: String(highest.counters) }
      ],
      recommendations: [
        'Review additional staffed counter availability.',
        'Schedule longer services through appointments.',
        'Promote eligible digital banking alternatives.'
      ],
      source: 'Synthetic branch network ranked by capacity utilization'
    }
  }

  if (/branch|summary|performance|report|overview/.test(q) || mentioned.length) {

    return {
      title: `${branch.name} Performance Summary`,
      answer:
        `The branch has a modeled efficiency score of ${getEfficiencyScore(branch)}/100. Its 14-day forecast indicates ${forecast.risk.toLowerCase()} peak capacity risk.`,
      metrics: [
        { label: 'Recorded visits', value: branch.visits.toLocaleString() },
        { label: 'Waiting time', value: `${branch.wait} min` },
        { label: 'Capacity load', value: `${branch.load}%` },
        { label: 'Satisfaction', value: `${branch.satisfaction}%` },
        { label: '14-day forecast', value: forecast.total.toLocaleString() },
        { label: 'Forecast risk', value: forecast.risk }
      ],
      recommendations: [
        'Review forecasted demand against available capacity.',
        'Monitor customer satisfaction and service bottlenecks.'
      ],
      source: 'Synthetic branch network and forecasting engine'
    }
  }

  return {
    title: 'BranchIQ Operations Assistant',
    answer:
      'I can answer supported questions about branch performance, demand forecasting, workforce requirements, customer feedback, queues and digital banking alternatives.',
    metrics: [],
    recommendations: [
      'Which branch is overloaded?',
      'How many staff are needed for 800 customers?',
      'Compare Vijayawada and Hyderabad.',
      'What if demand increases by 30%?',
      'Show customer complaints.'
    ],
    source: 'Rule-based intent recognition engine'
  }
}
