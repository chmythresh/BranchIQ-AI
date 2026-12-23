export const branchNetwork = [
  {
    id: 'VJA-001',
    name: 'Vijayawada Central',
    city: 'Vijayawada',
    lat: 16.5062,
    lng: 80.6480,
    visits: 2840,
    wait: 12,
    load: 78,
    staff: 12,
    counters: 6,
    satisfaction: 94
  },
  {
    id: 'HYD-001',
    name: 'Hyderabad Main',
    city: 'Hyderabad',
    lat: 17.3850,
    lng: 78.4867,
    visits: 3650,
    wait: 28,
    load: 96,
    staff: 18,
    counters: 8,
    satisfaction: 81
  },
  {
    id: 'GNT-001',
    name: 'Guntur City',
    city: 'Guntur',
    lat: 16.3067,
    lng: 80.4365,
    visits: 1820,
    wait: 8,
    load: 52,
    staff: 10,
    counters: 5,
    satisfaction: 97
  },
  {
    id: 'VSK-001',
    name: 'Visakhapatnam',
    city: 'Visakhapatnam',
    lat: 17.6868,
    lng: 83.2185,
    visits: 2530,
    wait: 19,
    load: 85,
    staff: 14,
    counters: 7,
    satisfaction: 89
  },
  {
    id: 'TPT-001',
    name: 'Tirupati Central',
    city: 'Tirupati',
    lat: 13.6288,
    lng: 79.4192,
    visits: 2005,
    wait: 10,
    load: 64,
    staff: 11,
    counters: 5,
    satisfaction: 95
  }
]

export type Branch = typeof branchNetwork[number]

export function getBranchStatus(load: number) {
  return load >= 90 ? 'Critical'
    : load >= 80 ? 'High'
    : 'Optimal'
}

export function getEfficiencyScore(branch: Branch) {
  const waitScore = Math.max(0, 100 - branch.wait * 2)
  const capacityScore = Math.max(0, 100 - Math.max(0, branch.load - 70) * 2)

  return Math.round(
    branch.satisfaction * 0.4 +
    waitScore * 0.35 +
    capacityScore * 0.25
  )
}

export function getDistance(a: Branch, b: Branch) {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) *
    Math.cos(b.lat * rad) *
    Math.sin(dLng / 2) ** 2

  return Math.round(
    6371 * 2 * Math.asin(Math.sqrt(Math.min(1, x)))
  )
}

export function recommendBranches(branch: Branch) {
  return branchNetwork
    .filter(b => b.id !== branch.id && b.load < 80)
    .map(b => ({
      ...b,
      distance: getDistance(branch, b),
      efficiency: getEfficiencyScore(b)
    }))
    .filter(b => b.distance <= 50)
    .sort((a, b) => a.distance - b.distance)
}
