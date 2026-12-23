import { defaults } from './settingsStore'
import type { Preferences } from './settingsStore'
import { branchNetwork } from '../branches/branchEngine'

export function validatePreferences(
  input: unknown
): Preferences {

  if (!input || typeof input !== 'object') {
    throw new Error('Invalid configuration file')
  }

  const data = input as Record<string, unknown>

  for (const key of Object.keys(defaults)) {

    const expected = defaults[key as keyof Preferences]

    if (typeof data[key] !== typeof expected) {
      throw new Error(`Invalid setting: ${key}`)
    }
  }

  const p = {
    ...defaults,
    ...Object.fromEntries(
      Object.keys(defaults).map(key => [key, data[key]])
    )
  } as Preferences

  if (!p.displayName.trim() ||
      p.displayName.length > 60 ||
      p.department.length > 100) {
    throw new Error('Invalid profile information')
  }

  if (!branchNetwork.some(b => b.id === p.branch)) {
    throw new Error('Invalid branch')
  }

  if (!['#2dd4bf', '#60a5fa', '#a78bfa',
        '#fbbf24', '#fb7185'].includes(p.accent)) {
    throw new Error('Invalid accent color')
  }

  if (![7, 14, 30].includes(p.forecastHorizon)) {
    throw new Error('Invalid forecast horizon')
  }

  const ranges = [
    [p.targetUtilization, 60, 95],
    [p.criticalThreshold, 75, 100],
    [p.productivity, 20, 150],
    [p.counterCapacity, 1, 30]
  ]

  if (ranges.some(([value, min, max]) =>
    !Number.isInteger(value) || value < min || value > max
  )) {
    throw new Error('Configuration value out of range')
  }

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

  if (!timePattern.test(p.openingTime) ||
      !timePattern.test(p.closingTime) ||
      p.openingTime >= p.closingTime) {
    throw new Error('Invalid branch operating hours')
  }

  return p
}

export function exportPreferences(p: Preferences) {

  const blob = new Blob(
    [JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      preferences: p
    }, null, 2)],
    { type: 'application/json' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'BranchIQ-Settings-Backup.json'
  link.click()

  URL.revokeObjectURL(url)
}

export async function importPreferences(file: File) {

  if (file.size > 100000) {
    throw new Error('Configuration file is too large')
  }

  const data = JSON.parse(await file.text())

  if (data.version !== 1) {
    throw new Error('Unsupported configuration version')
  }

  return validatePreferences(data.preferences)
}
