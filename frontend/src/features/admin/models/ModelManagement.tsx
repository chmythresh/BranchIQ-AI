import { useState } from 'react'

import {
  BrainCircuit, Database, Activity, Layers,
  Play, CheckCircle2, Trash2, Cpu, ShieldCheck
} from 'lucide-react'

import {
  ResponsiveContainer, LineChart, Line,
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts'

import { toast, Toaster } from 'sonner'

import KPICard from '../../../components/dashboard/KPICard'
import { useDatasetStore } from '../datasets/datasetStore'
import { analyzeDataset } from '../datasets/datasetEngine'
import { trainBaseline } from './modelEngine'
import { useModelStore } from './modelStore'

import './ModelManagement.css'

export default function ModelManagement() {
  const datasets = useDatasetStore(s => s.datasets)
  const models = useModelStore(s => s.models)
  const activeId = useModelStore(s => s.activeId)
  const addModel = useModelStore(s => s.addModel)
  const activate = useModelStore(s => s.activate)
  const removeModel = useModelStore(s => s.removeModel)

  const [datasetId, setDatasetId] = useState('')
  const [name, setName] = useState('Branch Demand Baseline')
  const [selectedId, setSelectedId] = useState('')
  const [training, setTraining] = useState(false)

  const dataset = datasets.find(d => d.id === datasetId)
    || datasets[0]

  const selected = models.find(m => m.id === selectedId)
    || models[0]

  const activeModel = models.find(m => m.id === activeId)

  const bestRMSE = models.length
    ? Math.min(...models.map(m => m.result.metrics.rmse))
    : null

  const metrics = [
    {
      title: 'Registered Models',
      value: String(models.length),
      change: 'Versioned ML experiments',
      icon: BrainCircuit,
      color: '#2dd4bf'
    },
    {
      title: 'Available Datasets',
      value: String(datasets.length),
      change: 'Registered training assets',
      icon: Database,
      color: '#60a5fa'
    },
    {
      title: 'Active Models',
      value: activeModel ? '1' : '0',
      change: 'Selected registry model',
      icon: Activity,
      color: '#a78bfa'
    },
    {
      title: 'Lowest Recorded RMSE',
      value: bestRMSE === null ? '--' : bestRMSE.toFixed(2),
      change: 'Recorded evaluation metric',
      icon: Layers,
      color: '#34d399'
    }
  ]

  function train() {
    if (!dataset || !name.trim()) {
      toast.error('Select a dataset and enter a model name')
      return
    }

    if (!analyzeDataset(dataset.rows, dataset.columns).ready) {
      toast.error('Dataset must pass basic schema validation')
      return
    }

    setTraining(true)

    window.setTimeout(() => {
      try {
        const result = trainBaseline(dataset.rows)

        const version = Math.max(
          0,
          ...models.filter(m => m.name === name.trim())
            .map(m => m.version)
        ) + 1

        const id = crypto.randomUUID()

        addModel({
          id,
          name: name.trim(),
          version,
          dataset: dataset.name,
          algorithm: 'Linear Regression',
          createdAt: new Date().toISOString(),
          result
        })

        setSelectedId(id)
        toast.success('Baseline model trained successfully')
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Training failed'
        )
      } finally {
        setTraining(false)
      }
    }, 50)
  }

  const comparison = models.map(model => ({
    model: `${model.name} v${model.version}`,
    MAE: Number(model.result.metrics.mae.toFixed(2)),
    RMSE: Number(model.result.metrics.rmse.toFixed(2))
  }))

  const tooltipStyle = {
    background: '#111827',
    border: '1px solid #334155',
    borderRadius: 10
  }

  return (
    <div className="ml-page">
      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <BrainCircuit size={16} />
            ENTERPRISE MACHINE LEARNING OPERATIONS
          </div>

          <h1>ML Model Management</h1>

          <p>
            Train, evaluate and manage banking intelligence models.
          </p>
        </div>

        <span className="ml-badge">
          <Cpu size={16} /> ML Operations Studio
        </span>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title} {...metric} index={index} />
        ))}
      </div>

      <div className="ml-banner">
        <BrainCircuit size={35} />
        <div>
          <h2>Intelligent Model Training</h2>
          <p>
            Run a real regression baseline directly in your browser.
            Evaluate predictions on held-out dates.
          </p>
        </div>
      </div>

      <div className="ml-grid">

        <section className="bi-card ml-training">
          <h3>Training Configuration</h3>

          <label>
            Model Name
            <input value={name} maxLength={80}
              onChange={e => setName(e.target.value)} />
          </label>

          <label>
            Training Dataset
            <select value={dataset?.id || ''}
              onChange={e => setDatasetId(e.target.value)}>
              {!datasets.length && (
                <option value="">No datasets available</option>
              )}

              {datasets.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Machine Learning Algorithm
            <select defaultValue="linear">
              <option value="linear">Linear Regression</option>
              <option disabled>Random Forest - Backend pending</option>
              <option disabled>XGBoost - Backend pending</option>
            </select>
          </label>

          <div className="ml-config">
            <span>Training / Testing</span>
            <strong>80 / 20 by date</strong>
          </div>

          <div className="ml-config">
            <span>Target Variable</span>
            <strong>customer_visits</strong>
          </div>

          <div className="ml-config">
            <span>Input Feature</span>
            <strong>active_counters</strong>
          </div>

          <button className="bm-primary"
            disabled={training || !dataset}
            onClick={train}>
            <Play size={17} />
            {training ? 'Training Model...' : 'Train Model'}
          </button>
        </section>

        <section className="bi-card">
          <h3>Algorithm Intelligence</h3>

          {[
            {
              name: 'Linear Regression',
              description: 'Browser-based statistical baseline',
              status: 'Available'
            },
            {
              name: 'Random Forest',
              description: 'Ensemble learning for nonlinear patterns',
              status: 'Planned'
            },
            {
              name: 'XGBoost',
              description: 'Gradient boosted decision trees',
              status: 'Planned'
            }
          ].map(algorithm => (
            <div className="ml-algorithm" key={algorithm.name}>
              <BrainCircuit size={25} />
              <div>
                <strong>{algorithm.name}</strong>
                <p>{algorithm.description}</p>
              </div>
              <small>{algorithm.status}</small>
            </div>
          ))}

          <div className="ml-notice">
            <ShieldCheck size={20} />
            <p>
              Evaluation metrics are calculated from actual
              baseline predictions, not simulated accuracy scores.
            </p>
          </div>
        </section>
      </div>

      <section className="bi-card">
        <h3>Model Registry</h3>

        <p className="ml-muted">
          {models.length} registered model versions
        </p>

        {!models.length && (
          <div className="ml-empty">
            <BrainCircuit size={45} />
            <h3>No trained models</h3>
            <p>Configure and train your first baseline model.</p>
          </div>
        )}

        {models.map(model => (
          <div key={model.id}
            className={`ml-model ${
              selected?.id === model.id ? 'selected' : ''
            }`}>

            <BrainCircuit size={26} />

            <button className="ml-model-name"
              onClick={() => setSelectedId(model.id)}>
              <strong>{model.name} v{model.version}</strong>
              <small>
                {model.algorithm} | {model.dataset}
              </small>
            </button>

            <span className="ml-badge">
              {activeId === model.id ? 'Active' : 'Trained'}
            </span>

            <button className="bm-secondary"
              disabled={activeId === model.id}
              onClick={() => {
                activate(model.id)
                toast.success('Registry model activated')
              }}>
              <CheckCircle2 size={16} /> Activate
            </button>

            <button className="bm-secondary"
              disabled={activeId === model.id}
              aria-label={`Delete ${model.name}`}
              onClick={() => {
                if (window.confirm('Delete this model version?')) {
                  removeModel(model.id)
                  toast.success('Model removed')
                }
              }}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </section>

      {selected && (
        <>
          <section className="bi-card">
            <h3>Model Performance Analytics</h3>

            <p className="ml-muted">
              {selected.name} v{selected.version}
            </p>

            <div className="ml-metrics">
              {[
                ['MAE', selected.result.metrics.mae.toFixed(2)],
                ['RMSE', selected.result.metrics.rmse.toFixed(2)],
                ['R2 Score', selected.result.metrics.r2.toFixed(3)],
                ['MAPE', selected.result.metrics.mape === null
                  ? 'N/A'
                  : `${selected.result.metrics.mape.toFixed(2)}%`]
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <p className="ml-muted">
              Training records: {selected.result.trainingRecords}
              {' | '}
              Testing records: {selected.result.testingRecords}
            </p>

            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={selected.result.predictions}>
                <CartesianGrid stroke="#263244"
                  strokeDasharray="3 3" />
                <XAxis dataKey="index"
                  tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Line type="monotone" dataKey="actual"
                  stroke="#2dd4bf" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="predicted"
                  stroke="#a78bfa" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </section>

          <div className="ml-grid">
            <section className="bi-card">
              <h3>Model Explainability</h3>

              <p className="ml-muted">
                Linear regression coefficients
              </p>

              <div className="ml-config">
                <span>Active Counters Coefficient</span>
                <strong>{selected.result.slope.toFixed(4)}</strong>
              </div>

              <div className="ml-config">
                <span>Intercept</span>
                <strong>{selected.result.intercept.toFixed(4)}</strong>
              </div>

              <div className="ml-notice">
                <p>
                  This coefficient describes a statistical
                  association, not a causal relationship.
                </p>
              </div>
            </section>

            <section className="bi-card">
              <h3>Model Activation Status</h3>

              <div className="ml-algorithm">
                <Activity size={25} />
                <div>
                  <strong>{activeModel?.name || 'No active model'}</strong>
                  <p>{activeModel
                    ? `Version ${activeModel.version}`
                    : 'Activate a trained model from the registry'}
                  </p>
                </div>
              </div>

              <p className="ml-muted">
                Registry activation only. Production inference
                integration is pending.
              </p>
            </section>
          </div>

          <section className="bi-card">
            <h3>Model Comparison</h3>

            <p className="ml-muted">
              Compare recorded errors. Fair comparisons require
              identical evaluation datasets and splits.
            </p>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparison}>
                <CartesianGrid stroke="#263244"
                  strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="model"
                  tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="MAE" fill="#2dd4bf"
                  radius={[5, 5, 0, 0]} />
                <Bar dataKey="RMSE" fill="#a78bfa"
                  radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </>
      )}
    </div>
  )
}
