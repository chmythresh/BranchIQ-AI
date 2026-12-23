import { useEffect, useState } from 'react'

import {
  Layers3, Users, Clock3, Activity,
  CheckCircle2, Play, Pause, RotateCcw,
  Sparkles
} from 'lucide-react'

import KPICard from '../../components/dashboard/KPICard'
import BankScene from './BankScene'

import {
  createSimulation,
  advanceSimulation,
  toggleCounter,
  getSimulationMetrics
} from './simulationEngine'

import type { Scenario } from './simulationEngine'

import './DigitalTwin.css'

export default function DigitalTwin() {
  const [state, setState] = useState(createSimulation)
  const [running, setRunning] = useState(false)
  const [scenario, setScenario] = useState<Scenario>('Normal')
  const [speed, setSpeed] = useState(1)
  const [heatmap, setHeatmap] = useState(true)

  const metrics = getSimulationMetrics(state)

  useEffect(() => {
    if (!running) return

    const timer = window.setInterval(() => {
      setState(previous =>
        advanceSimulation(previous, scenario)
      )
    }, 1000 / speed)

    return () => window.clearInterval(timer)
  }, [running, scenario, speed])

  function reset() {
    setRunning(false)
    setState(createSimulation())
  }

  return (
    <div className="dt-page">

      <div className="bi-hero">
        <div>
          <div className="bi-eyebrow">
            <Layers3 size={17} />
            VIRTUAL BRANCH INTELLIGENCE
          </div>

          <h1>3D Bank Digital Twin</h1>

          <p>
            Simulate customer flow, congestion and operational decisions.
          </p>
        </div>

        <span className="bi-tag">INTERACTIVE 3D SIMULATION</span>
      </div>

      <div className="bi-kpi-grid">

        <KPICard title="Customers Inside"
          value={String(metrics.inside)}
          change="Simulated branch occupancy"
          color="#2dd4bf" icon={Users} index={0} />

        <KPICard title="Waiting Customers"
          value={String(metrics.waiting)}
          change={`${metrics.congestion} congestion`}
          color="#fbbf24" icon={Clock3} index={1} />

        <KPICard title="Active Counters"
          value={`${metrics.active}/6`}
          change={`${metrics.utilization}% busy`}
          color="#a78bfa" icon={Activity} index={2} />

        <KPICard title="Completed Services"
          value={String(metrics.completed)}
          change={`${state.minute} simulated minutes`}
          color="#60a5fa" icon={CheckCircle2} index={3} />

      </div>

      <section className="bi-card">

        <div className="bi-card-heading">
          <div>
            <h3>Virtual Banking Environment</h3>
            <p>Drag to rotate, scroll to zoom and click counter labels</p>
          </div>

          <span className="bi-tag">
            {running ? 'RUNNING' : 'PAUSED'}
          </span>
        </div>

        <div className="dt-controls">

          <button className="bi-export"
            onClick={() => setRunning(!running)}>
            {running ? <Pause size={17} /> : <Play size={17} />}
            {running ? 'Pause' : 'Start Simulation'}
          </button>

          <button className="dt-button" onClick={reset}>
            <RotateCcw size={17} /> Reset
          </button>

          <select aria-label="Demand scenario"
            value={scenario}
            onChange={e => setScenario(e.target.value as Scenario)}>
            <option>Normal</option>
            <option>Peak Hours</option>
            <option>High Demand</option>
          </select>

          <select aria-label="Simulation speed"
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}>
            <option value={1}>1x Speed</option>
            <option value={2}>2x Speed</option>
            <option value={5}>5x Speed</option>
          </select>

          <button className="dt-button"
            onClick={() => setHeatmap(!heatmap)}>
            Heatmap: {heatmap ? 'ON' : 'OFF'}
          </button>

        </div>

        <div className="dt-scene">
          <BankScene
            state={state}
            running={running}
            heatmap={heatmap}
            onToggle={id =>
              setState(previous => toggleCounter(previous, id))
            }
          />

          <div className="dt-scene-info">
            SIMULATION TIME: {state.minute} MIN
          </div>
        </div>

        <div className="dt-legend">
          <span><i style={{background:'#2dd4bf'}} /> Available</span>
          <span><i style={{background:'#f59e0b'}} /> Busy counter</span>
          <span><i style={{background:'#64748b'}} /> Closed</span>
          <span><i style={{background:'#fbbf24'}} /> Waiting customer</span>
          <span><i style={{background:'#60a5fa'}} /> Serving customer</span>
        </div>

      </section>

      <div className="dt-bottom-grid">

        <section className="bi-card">

          <div className="bi-card-heading">
            <div>
              <h3>Service Counter Control</h3>
              <p>Manage simulated branch capacity</p>
            </div>
          </div>

          <div className="dt-counter-grid">

            {state.queue.counters.map(counter => {
              const busy = state.queue.tokens.some(
                t => t.counter === counter.id &&
                t.status === 'Serving'
              )

              return (
                <button
                  key={counter.id}
                  disabled={busy}
                  className={`dt-counter-control ${
                    counter.active ? 'active' : ''
                  }`}
                  onClick={() =>
                    setState(previous =>
                      toggleCounter(previous, counter.id)
                    )
                  }
                >
                  <strong>Counter {counter.id}</strong>
                  <span>
                    {busy ? 'Busy' : counter.active ? 'Open' : 'Closed'}
                  </span>
                </button>
              )
            })}

          </div>

        </section>

        <section className="bi-card bi-insights">

          <div className="bi-card-heading">
            <h3><Sparkles size={20} /> Operational Intelligence</h3>
          </div>

          <article className="bi-insight">
            <strong>Congestion assessment</strong>
            <p>
              {metrics.congestion} congestion detected with
              {' '}{metrics.waiting} waiting customers.
            </p>
          </article>

          <article className="bi-insight">
            <strong>Staffing recommendation</strong>
            <p>
              {metrics.waiting >= 10
                ? metrics.active < 6
                  ? 'Consider opening additional staffed counters.'
                  : 'All counters are active. Consider appointments or digital service alternatives.'
                : 'Continue monitoring current service capacity.'}
            </p>
          </article>

          <article className="bi-insight">
            <strong>Estimated workload clearance</strong>
            <p>
              {metrics.estimatedWait === null
                ? 'No active counters.'
                : `Approximately ${metrics.estimatedWait} minutes without new arrivals, based on remaining workload.`}
            </p>
          </article>

        </section>

      </div>

    </div>
  )
}
