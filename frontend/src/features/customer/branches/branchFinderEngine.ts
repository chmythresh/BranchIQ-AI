import type { AdminBranch } from '../../admin/store/adminStore'

export type Location = {
  lat: number
  lng: number
}

export function distanceKm(a: Location, b: Location) {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) *
    Math.cos(b.lat * rad) *
    Math.sin(dLng / 2) ** 2

  return Math.round(
    6371 * 2 * Math.asin(Math.sqrt(Math.min(1, x))) * 10
  ) / 10
}

export function congestion(load: number, critical = 90) {
  if (load >= critical) return 'Critical'
  if (load >= critical - 10) return 'Busy'
  return 'Optimal'
}

export function branchColor(load: number, critical = 90) {
  const status = congestion(load, critical)
  return status === 'Critical' ? '#fb7185'
    : status === 'Busy' ? '#fbbf24'
    : '#2dd4bf'
}

export function recommendBranch(
  branches: AdminBranch[],
  location: Location | null
) {
  const score = (b: AdminBranch) =>
    b.wait +
    b.load * 0.15 +
    (100 - b.satisfaction) * 0.2 +
    (location ? distanceKm(location, b) * 0.5 : 0)

  return branches
    .filter(b => b.active)
    .sort((a, b) => score(a) - score(b))[0]
}
