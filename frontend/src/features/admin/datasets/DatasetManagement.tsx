import { useMemo, useRef, useState } from 'react'

import {
  Database, UploadCloud, Download, Trash2,
  Sparkles, Layers, ShieldCheck, AlertTriangle,
  FileSpreadsheet, CheckCircle2, Search
} from 'lucide-react'

import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'

import Papa from 'papaparse'
import { toast, Toaster } from 'sonner'

import KPICard from '../../../components/dashboard/KPICard'
import { useAdminStore } from '../store/adminStore'
import { useDatasetStore } from './datasetStore'
import type { Dataset } from './datasetStore'

import {
  analyzeDataset,
  generateBankingData
} from './datasetEngine'

import type { DataRow } from './datasetEngine'

import './DatasetManagement.css'

export default function DatasetManagement() {
  const datasets = useDatasetStore(s => s.datasets)
  const addDataset = useDatasetStore(s => s.addDataset)
  const removeDataset = useDatasetStore(s => s.removeDataset)
  const branches = useAdminStore(s => s.branches)

  const [selectedId, setSelectedId] = useState('')
  const [count, setCount] = useState(1000)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [dragging, setDragging] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  const selected = datasets.find(d => d.id === selectedId)
    || datasets[0]

  const quality = useMemo(() =>
    selected
      ? analyzeDataset(selected.rows, selected.columns)
      : null,
    [selected]
  )

  const analyses = useMemo(() =>
    datasets.map(d => analyzeDataset(d.rows, d.columns)),
    [datasets]
  )

  const totalRecords = datasets.reduce(
    (sum, d) => sum + d.rows.length, 0
  )

  const averageQuality = analyses.length
    ? Math.round(analyses.reduce(
        (sum, a) => sum + a.quality, 0
      ) / analyses.length)
    : 0

  const metrics = [
    {
      title: 'Total Datasets',
      value: String(datasets.length),
      change: 'Registered data assets',
      icon: Database,
      color: '#2dd4bf'
    },
    {
      title: 'Total Records',
      value: totalRecords.toLocaleString(),
      change: 'Available banking records',
      icon: Layers,
      color: '#60a5fa'
    },
    {
      title: 'Data Quality',
      value: `${averageQuality}%`,
      change: 'Average dataset score',
      icon: ShieldCheck,
      color: '#a78bfa'
    },
    {
      title: 'Schema Ready',
      value: String(analyses.filter(a => a.ready).length),
      change: 'Passed basic ML checks',
      icon: CheckCircle2,
      color: '#34d399'
    }
  ]

  function register(dataset: Dataset) {
    const error = addDataset(dataset)

    if (error) {
      toast.error(error)
      return
    }

    setSelectedId(dataset.id)
    setPage(1)
    setSearch('')
    toast.success('Dataset registered successfully')
  }

  function generate() {
    const ids = branches.filter(b => b.active).map(b => b.id)

    if (!ids.length) {
      toast.error('At least one active branch is required')
      return
    }

    const rows = generateBankingData(count, ids)

    register({
      id: crypto.randomUUID(),
      name: `Banking Synthetic - ${count} Records`,
      source: 'Synthetic',
      createdAt: new Date().toISOString(),
      columns: Object.keys(rows[0]),
      rows
    })
  }

  function upload(file?: File) {
    if (!file) return

    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please select a CSV file')
      return
    }

    if (file.size > 1000000) {
      toast.error('Maximum CSV size is 1 MB in demo mode')
      return
    }

    Papa.parse<DataRow>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: header => header.trim().toLowerCase(),

      complete: result => {
        if (result.errors.length) {
          toast.error('Invalid CSV structure')
          return
        }

        if (!result.data.length || !result.meta.fields?.length) {
          toast.error('CSV file contains no records')
          return
        }

        register({
          id: crypto.randomUUID(),
          name: file.name,
          source: 'Uploaded',
          createdAt: new Date().toISOString(),
          columns: result.meta.fields,
          rows: result.data
        })
      },

      error: () => toast.error('Unable to read CSV file')
    })
  }

  function download(dataset: Dataset) {
    const csv = Papa.unparse(dataset.rows, {
      columns: dataset.columns,
      escapeFormulae: true
    })

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = dataset.name.replace(/\.csv$/i, '') + '.csv'
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Dataset exported')
  }

  const distribution = useMemo(() => {
    const counts = new Map<string, number>()

    selected?.rows.forEach(row => {
      const service = row.service || 'Unspecified'
      counts.set(service, (counts.get(service) || 0) + 1)
    })

    return Array.from(counts, ([service, records]) => ({
      service, records
    })).sort((a, b) => b.records - a.records).slice(0, 10)
  }, [selected])

  const filtered = selected?.rows.filter(row =>
    Object.values(row).join(' ').toLowerCase()
      .includes(search.toLowerCase())
  ) || []

  const pages = Math.max(1, Math.ceil(filtered.length / 10))
  const currentPage = Math.min(page, pages)

  return (
    <div className="dm-page">
      <Toaster theme="dark" richColors position="top-right" />

      <div className="ad-hero">
        <div>
          <div className="bi-eyebrow">
            <Database size={16} />
            ENTERPRISE DATA INTELLIGENCE
          </div>

          <h1>Dataset Management</h1>

          <p>
            Build, validate and explore banking datasets
            for intelligent operations.
          </p>
        </div>

        <button className="bm-primary"
          onClick={() => inputRef.current?.click()}>
          <UploadCloud size={18} /> Upload Dataset
        </button>
      </div>

      <div className="bi-kpi-grid">
        {metrics.map((metric, index) => (
          <KPICard key={metric.title} {...metric} index={index} />
        ))}
      </div>

      <div className="dm-grid">

        <section className="bi-card dm-generator">
          <div className="dm-icon">
            <Sparkles size={25} />
          </div>

          <h3>Synthetic Data Generator</h3>

          <p>
            Generate realistic demonstration records
            using the active banking network.
          </p>

          <label>Number of records</label>

          <select value={count}
            onChange={e => setCount(Number(e.target.value))}>
            <option value={100}>100 records</option>
            <option value={500}>500 records</option>
            <option value={1000}>1,000 records</option>
            <option value={2000}>2,000 records</option>
            <option value={5000}>5,000 records</option>
          </select>

          <button className="bm-primary" onClick={generate}>
            <Sparkles size={17} /> Generate Dataset
          </button>
        </section>

        <section className="bi-card">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={e => {
              upload(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          <button
            type="button"
            className={`dm-dropzone ${dragging ? 'dragging' : ''}`}
            onClick={() => inputRef.current?.click()}
            onDragOver={e => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => {
              e.preventDefault()
              setDragging(false)
              upload(e.dataTransfer.files[0])
            }}>
            <UploadCloud size={42} />
            <strong>Drag and drop your CSV file</strong>
            <span>or click to browse files</span>
            <small>CSV format - Maximum 1 MB</small>
          </button>
        </section>
      </div>

      <section className="bi-card">
        <h3>Dataset Registry</h3>
        <p className="dm-muted">{datasets.length} registered datasets</p>

        <div className="dm-registry">
          {datasets.map(dataset => (
            <div key={dataset.id}
              className={`dm-dataset ${
                selected?.id === dataset.id ? 'selected' : ''
              }`}>

              <FileSpreadsheet size={24} />

              <button className="dm-dataset-name" onClick={() => {
                setSelectedId(dataset.id)
                setSearch('')
                setPage(1)
              }}>
                <strong>{dataset.name}</strong>
                <small>
                  {dataset.source} | {dataset.rows.length.toLocaleString()}
                  {' '}records | {dataset.columns.length} columns
                </small>
              </button>

              <button className="bm-secondary"
                aria-label={`Download ${dataset.name}`}
                onClick={() => download(dataset)}>
                <Download size={16} />
              </button>

              <button className="bm-secondary"
                aria-label={`Delete ${dataset.name}`}
                onClick={() => {
                  if (window.confirm(`Delete ${dataset.name}?`)) {
                    removeDataset(dataset.id)
                    setPage(1)
                    toast.success('Dataset deleted')
                  }
                }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          {!datasets.length && (
            <div className="dm-empty">
              <Database size={42} />
              <h3>No datasets registered</h3>
              <p>Generate or upload your first banking dataset.</p>
            </div>
          )}
        </div>
      </section>

      {selected && quality && (
        <>
          <div className="dm-grid">

            <section className="bi-card">
              <h3>Data Quality Intelligence</h3>
              <p className="dm-muted">{selected.name}</p>

              <div className="dm-score"
                style={{
                  background: `conic-gradient(
                    #2dd4bf ${quality.quality}%,
                    #263244 0
                  )`
                }}>
                <div>
                  <strong>{quality.quality}%</strong>
                  <small>Quality score</small>
                </div>
              </div>

              {[
                ['Completeness', quality.completeness],
                ['Uniqueness', quality.uniqueness],
                ['Validity', quality.validity]
              ].map(([label, value]) => (
                <div className="dm-progress" key={label}>
                  <div>
                    <span>{label}</span>
                    <strong>{value}%</strong>
                  </div>

                  <div className="dm-track">
                    <div style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </section>

            <section className="bi-card">
              <h3>ML Schema Readiness</h3>

              <div className={`dm-readiness ${
                quality.ready ? 'ready' : 'warning'
              }`}>
                {quality.ready
                  ? <CheckCircle2 size={25} />
                  : <AlertTriangle size={25} />}

                <div>
                  <strong>{quality.ready
                    ? 'Basic validation passed'
                    : 'Dataset requires review'}</strong>

                  <p>Minimum 100 records and required features.</p>
                </div>
              </div>

              {[
                ['Missing Values', quality.missing],
                ['Duplicate Records', quality.duplicates],
                ['Invalid Numeric Values', quality.invalid],
                ['Missing Features', quality.missingFeatures.length]
              ].map(([label, value]) => (
                <div className="dm-validation" key={label}>
                  <span>{label}</span>
                  <strong style={{
                    color: Number(value) > 0 ? '#fbbf24' : '#2dd4bf'
                  }}>{value}</strong>
                </div>
              ))}

              {!!quality.missingFeatures.length && (
                <p className="dm-muted">
                  Missing: {quality.missingFeatures.join(', ')}
                </p>
              )}

              <p className="dm-muted">
                Schema checks do not guarantee model performance.
              </p>
            </section>
          </div>

          <section className="bi-card">
            <h3>Service Distribution Analytics</h3>

            <p className="dm-muted">
              Record distribution across service categories
            </p>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={distribution}>
                <CartesianGrid
                  stroke="#263244"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="service"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  interval={0}
                  height={60}
                />

                <YAxis allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />

                <Tooltip contentStyle={{
                  background: '#111827',
                  border: '1px solid #334155',
                  borderRadius: 10
                }} />

                <Bar dataKey="records" fill="#2dd4bf"
                  radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>

          <section className="bi-card">
            <h3>Dataset Explorer</h3>

            <p className="dm-muted">
              {filtered.length.toLocaleString()} matching records
            </p>

            <div className="bm-filters">
              <div className="bm-search">
                <Search size={18} />
                <input
                  placeholder="Search dataset records..."
                  aria-label="Search dataset records"
                  value={search}
                  onChange={e => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                />
              </div>

              <button className="bm-secondary"
                onClick={() => download(selected)}>
                <Download size={16} /> Export CSV
              </button>
            </div>

            <div className="bi-table-scroll">
              <table className="bi-table dm-table">
                <thead>
                  <tr>
                    {selected.columns.map(column => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filtered.slice(
                    (currentPage - 1) * 10,
                    currentPage * 10
                  ).map((row, i) => (
                    <tr key={i}>
                      {selected.columns.map(column => (
                        <td key={column}>{row[column] || '-'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dm-pagination">
              <span>Page {currentPage} of {pages}</span>

              <div className="bm-actions">
                <button className="bm-secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}>
                  Previous
                </button>

                <button className="bm-secondary"
                  disabled={currentPage >= pages}
                  onClick={() => setPage(currentPage + 1)}>
                  Next
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
