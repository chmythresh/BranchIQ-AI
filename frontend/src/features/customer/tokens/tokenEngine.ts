import { services } from '../../queue/queueEngine'
import type { AdminBranch } from '../../admin/store/adminStore'
import type { CustomerToken } from '../store/customerStore'

export { services }

export function estimateToken(
  branch: AdminBranch,
  serviceName: string,
  tokens: CustomerToken[]
) {
  const service = services.find(s => s.name === serviceName)
    ?? services[0]

  const counters = Math.max(1, branch.counters)

  const active = tokens.filter(t =>
    t.branchId === branch.id &&
    (t.status === 'Waiting' || t.status === 'Serving')
  )

  const workload = active.reduce((sum, t) =>
    sum + (services.find(s => s.name === t.service)?.minutes ?? 6),
    0
  )

  const estimatedWait = Math.max(
    0,
    Math.ceil(branch.wait + workload / counters)
  )

  const customersAhead = Math.max(
    0,
    Math.round(branch.wait * counters / 10) + active.length
  )

  return {
    estimatedWait,
    customersAhead,
    serviceMinutes: service.minutes,
    totalMinutes: estimatedWait + service.minutes
  }
}

export function findAlternatives(
  branches: AdminBranch[],
  selected: AdminBranch,
  service: string,
  tokens: CustomerToken[]
) {
  const current = estimateToken(selected, service, tokens)

  return branches
    .filter(b =>
      b.active &&
      b.id !== selected.id &&
      b.city === selected.city &&
      b.counters > 0
    )
    .map(branch => ({
      branch,
      ...estimateToken(branch, service, tokens)
    }))
    .filter(item => item.estimatedWait < current.estimatedWait)
    .sort((a, b) => a.estimatedWait - b.estimatedWait)
    .slice(0, 3)
}

export function createDigitalToken(
  branch: AdminBranch,
  service: string,
  tokens: CustomerToken[]
): CustomerToken {
  const estimate = estimateToken(branch, service, tokens)

  return {
    id: `${branch.id}-${crypto.randomUUID().toUpperCase()}`,
    branchId: branch.id,
    service,
    createdAt: new Date().toISOString(),
    status: 'Waiting',
    estimatedWait: estimate.estimatedWait,
    serviceMinutes: estimate.serviceMinutes,
    customersAhead: estimate.customersAhead
  }
}

export function displayToken(id: string) {
  const parts = id.split('-')
  return `${parts[0]}-${parts.slice(2).join('').slice(0, 8)}`
}
