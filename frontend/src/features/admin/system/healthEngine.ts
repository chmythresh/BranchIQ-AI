export type ServiceHealth = {
  name: string
  description: string
  status: 'Operational' | 'Unavailable' | 'Pending'
  latency: number | null
}

export type HealthSnapshot = {
  time: string
  latency: number
  storage: number
  online: number
}

export async function checkSystem() {
  const start = performance.now()

  let storageAvailable = true
  let storageBytes = 0

  try {
    localStorage.setItem('branchiq-health-test', 'ok')
    localStorage.removeItem('branchiq-health-test')

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)

      if (key?.startsWith('branchiq-')) {
        storageBytes += new Blob([
          localStorage.getItem(key) || ''
        ]).size
      }
    }
  } catch {
    storageAvailable = false
  }

  const latency = Number((performance.now() - start).toFixed(2))

  const services: ServiceHealth[] = [
    {
      name: 'Frontend Application',
      description: 'React application runtime',
      status: 'Operational',
      latency: null
    },
    {
      name: 'Browser Storage',
      description: 'Local workspace persistence',
      status: storageAvailable ? 'Operational' : 'Unavailable',
      latency
    },
    {
      name: 'Network Connectivity',
      description: 'Browser-reported network connection',
      status: navigator.onLine ? 'Operational' : 'Unavailable',
      latency: null
    },
    {
      name: 'FastAPI Backend',
      description: 'REST API integration',
      status: 'Pending',
      latency: null
    },
    {
      name: 'PostgreSQL Database',
      description: 'Enterprise database infrastructure',
      status: 'Pending',
      latency: null
    },
    {
      name: 'Redis Cache',
      description: 'Distributed caching service',
      status: 'Pending',
      latency: null
    },
    {
      name: 'Python ML Engine',
      description: 'Forecasting and model inference',
      status: 'Pending',
      latency: null
    },
    {
      name: 'AI Copilot Service',
      description: 'External language model integration',
      status: 'Pending',
      latency: null
    }
  ]

  return {
    services,
    snapshot: {
      time: new Date().toLocaleTimeString(),
      latency,
      storage: Number((storageBytes / 1024).toFixed(2)),
      online: services.filter(
        s => s.status === 'Operational'
      ).length
    }
  }
}
