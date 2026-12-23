export const globalDefaults = {
  organizationName: 'BranchIQ Banking Network',
  organizationCode: 'BIQ-INDIA',
  country: 'India',
  timezone: 'Asia/Kolkata',
  currency: 'INR',
  supportEmail: 'support@branchiq.demo',

  openingTime: '09:00',
  closingTime: '17:00',
  maximumWait: 20,
  criticalThreshold: 90,
  counterCapacity: 6,

  forecastHorizon: 14,
  targetUtilization: 85,
  productivity: 70,
  confidenceLevel: 95,
  autoRecommendations: true,

  sessionTimeout: 30,
  passwordLength: 12,
  requireMFA: false,
  enforceRBAC: true,

  congestionAlerts: true,
  staffingAlerts: true,
  modelAlerts: true,
  systemAlerts: true,
  customerAlerts: true,

  forecastingEnabled: true,
  workforceEnabled: true,
  digitalTwinEnabled: true,
  copilotEnabled: true,
  customerPortalEnabled: true,
  reportsEnabled: true,

  maintenanceMode: false,
  maintenanceMessage: 'Scheduled platform maintenance.',
  auditRetention: 90
}

export type GlobalConfig = typeof globalDefaults

export function validateConfig(value: unknown): GlobalConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid configuration format')
  }

  const source = value as Record<string, unknown>

  for (const [key, original] of Object.entries(globalDefaults)) {
    const item = source[key]

    if (typeof item !== typeof original) {
      throw new Error(`Invalid configuration field: ${key}`)
    }

    if (typeof item === 'number' && !Number.isFinite(item)) {
      throw new Error(`Invalid number: ${key}`)
    }
  }

  const config = Object.fromEntries(
    Object.keys(globalDefaults).map(key => [key, source[key]])
  ) as GlobalConfig

  const ranges: [number, number, number, string][] = [
    [config.maximumWait, 1, 180, 'Maximum waiting time'],
    [config.criticalThreshold, 50, 100, 'Critical threshold'],
    [config.counterCapacity, 1, 100, 'Counter capacity'],
    [config.forecastHorizon, 7, 90, 'Forecast horizon'],
    [config.targetUtilization, 50, 95, 'Target utilization'],
    [config.productivity, 1, 500, 'Productivity'],
    [config.confidenceLevel, 80, 99, 'Confidence level'],
    [config.sessionTimeout, 5, 480, 'Session timeout'],
    [config.passwordLength, 8, 64, 'Password length'],
    [config.auditRetention, 30, 3650, 'Audit retention']
  ]

  for (const [number, min, max, label] of ranges) {
    if (!Number.isInteger(number) || number < min || number > max) {
      throw new Error(`${label} must be between ${min} and ${max}`)
    }
  }

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

  if (!timePattern.test(config.openingTime)
    || !timePattern.test(config.closingTime)
    || config.openingTime >= config.closingTime) {
    throw new Error('Invalid branch operating hours')
  }

  if (!config.organizationName.trim()
    || !config.organizationCode.trim()
    || !config.country.trim()) {
    throw new Error('Organization details are required')
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.supportEmail)) {
    throw new Error('Invalid support email')
  }

  try {
    new Intl.DateTimeFormat('en-IN', {
      timeZone: config.timezone
    })
  } catch {
    throw new Error('Invalid timezone')
  }

  if (!/^[A-Z]{3}$/.test(config.currency)) {
    throw new Error('Currency must be a three-letter code')
  }

  if (config.maintenanceMode && !config.maintenanceMessage.trim()) {
    throw new Error('Maintenance message is required')
  }

  return config
}

export function exportConfig(config: GlobalConfig) {
  const content = JSON.stringify({
    version: 1,
    exportedAt: new Date().toISOString(),
    configuration: config
  }, null, 2)

  const url = URL.createObjectURL(
    new Blob([content], { type: 'application/json' })
  )

  const link = document.createElement('a')
  link.href = url
  link.download = 'BranchIQ-Global-Configuration.json'
  link.click()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
