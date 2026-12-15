import { useSettings } from '../settings/settingsStore'
import { useMemo, useRef, useState } from 'react'

import {
  FileBarChart, Users, Clock3, Activity,
  Heart, Sparkles, Download, FileText,
  Sheet, Printer, Building2, TrendingUp
} from 'lucide-react'

import { branchNetwork } from '../branches/branchEngine'
import KPICard from '../../components/dashboard/KPICard'

import {
  generateReport,
  getReportTable
} from './reportEngine'

import type { ReportType } from './reportEngine'

import ReportCharts from './ReportCharts'
import { exportCSV } from './csvExporter'
import { exportPDF } from './pdfExporter'
import { exportExcel } from './excelExporter'

import './ReportsAnalytics.css'

const reportTypes: ReportType[] = [
  'Executive Summary',
  'Branch Performance',
  'Demand Forecast',
  'Workforce Analysis',
  'Customer Experience'
]

export default function ReportsAnalytics() {

  const [branch, setBranch] = useState('all')
  const [days, setDays] = useState(() => useSettings.getState().preferences.forecastHorizon)

  const [type, setType] = useState<ReportType>(
    'Executive Summary'
  )

  const [exporting, setExporting] = useState('')
  const [notice, setNotice] = useState('')

  const chartRef = useRef<HTMLDivElement>(null)

  const report = useMemo(
    () => generateReport(branch, days),
    [branch, days]
  )

  const table = getReportTable(report, type)

  const metrics = [
    {
      title: 'Recorded Customer Visits',
      value: report.totalVisits.toLocaleString(),
      change: 'Synthetic branch snapshot',
      icon: Users,
      color: '#2dd4bf'
    },
    {
      title: 'Average Waiting Time',
      value: `${report.averageWait} min`,
      change: 'Selected branch average',
      icon: Clock3,
      color: '#60a5fa'
    },
    {
      title: 'Average Capacity Load',
      value: `${report.averageLoad}%`,
      change: 'Operational utilization',
      icon: Activity,
      color: '#a78bfa'
    },
    {
      title: 'Average Satisfaction',
      value: `${report.satisfaction}%`,
      change: 'Sample branch scores',
      icon: Heart,
      color: '#fbbf24'
    }
  ]

  async function download(format: string) {

    setExporting(format)
    setNotice('')

    try {

      if (format === 'PDF') {
        await exportPDF(report, type, chartRef.current)
      }

      if (format === 'Excel') {
        await exportExcel(report)
      }

      if (format === 'CSV') {
        exportCSV(report, type)
      }

      setNotice(`${format} report generated. Check your downloads.`)

    } catch (error) {

      console.error(error)
      setNotice(`Unable to generate ${format} report. Please try again.`)

    } finally {

      setExporting('')
    }
  }

  return (
    <div className="rp-page">

      <div className="bi-hero">

        <div>

          <div className="bi-eyebrow">
            <FileBarChart size={17} />
            ENTERPRISE REPORTING INTELLIGENCE
          </div>

          <h1>Reports & Analytics</h1>

          <p>
            Transform banking operations data into actionable insights.
          </p>

        </div>

        <button className="bi-export rp-no-print"
          onClick={() => download('PDF')}
          disabled={!!exporting}>

          <Download size={18} />

          {exporting === 'PDF'
            ? 'Generating PDF...'
            : 'Export PDF Report'}

        </button>

      </div>

      <section className="bi-card rp-filters rp-no-print">

        <div className="rp-filter">

          <label htmlFor="rp-branch">BRANCH SELECTION</label>

          <select id="rp-branch"
            value={branch}
            onChange={e => setBranch(e.target.value)}>

            <option value="all">All Branches</option>

            {branchNetwork.map(b => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}

          </select>

        </div>

        <div className="rp-filter">

          <label htmlFor="rp-type">REPORT TYPE</label>

          <select id="rp-type"
            value={type}
            onChange={e => setType(e.target.value as ReportType)}>

            {reportTypes.map(item => (
              <option key={item}>{item}</option>
            ))}

          </select>

        </div>

        <div className="rp-filter">

          <label htmlFor="rp-days">FORECAST HORIZON</label>

          <select id="rp-days"
            value={days}
            onChange={e => setDays(Number(e.target.value))}>

            <option value={7}>Next 7 Days</option>
            <option value={14}>Next 14 Days</option>
            <option value={30}>Next 30 Days</option>

          </select>

        </div>

      </section>

      <div className="rp-print-context">
        <strong>{type}</strong>
        <span>
          {branch === 'all' ? 'All branches'
            : branchNetwork.find(b => b.id === branch)?.name}
          {' | '}{days}-day forecast
          {' | Synthetic data'}
        </span>
      </div>

      <div className="bi-kpi-grid">

        {metrics.map((metric, index) => (
          <KPICard
            key={metric.title}
            {...metric}
            index={index}
          />
        ))}

      </div>

      <div className="rp-secondary-grid">

        <section className="bi-card rp-mini">

          <TrendingUp size={24} />

          <div>
            <small>Predicted Customer Visits</small>
            <strong>{report.totalForecast.toLocaleString()}</strong>
            <span>Next {days} days</span>
          </div>

        </section>

        <section className="bi-card rp-mini">

          <Users size={24} />

          <div>
            <small>Additional Counter Staff</small>
            <strong>{report.totalShortage}</strong>
            <span>Peak demand capacity model</span>
          </div>

        </section>

        <section className="bi-card rp-mini">

          <Building2 size={24} />

          <div>
            <small>Branches Included</small>
            <strong>{report.rows.length}</strong>
            <span>Selected report scope</span>
          </div>

        </section>

      </div>

      <div ref={chartRef} className="rp-chart-capture">

        <ReportCharts report={report} type={type} />

      </div>

      <section className="bi-card rp-table-card">

        <div className="rp-section-header">

          <div>
            <h3>{type}</h3>
            <p>Detailed operational reporting data</p>
          </div>

          <span className="bi-tag">
            {report.rows.length} BRANCHES
          </span>

        </div>

        <div className="bi-table-scroll">

          <table className="bi-table">

            <thead>
              <tr>
                {table.headers.map(header => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>

            <tbody>

              {table.rows.map((row, index) => (

                <tr key={index}>

                  {row.map((value, column) => (
                    <td key={column}>{value}</td>
                  ))}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </section>

      <section className="bi-card rp-insights">

        <div className="rp-section-header">

          <div>
            <h3>
              <Sparkles size={20} />
              Intelligent Executive Summary
            </h3>

            <p>Calculated insights from the selected report data</p>
          </div>

          <span className="bi-tag">RULE-BASED</span>

        </div>

        {report.insights.map((insight, index) => (

          <div className="rp-insight" key={index}>

            <span>{String(index + 1).padStart(2, '0')}</span>

            <p>{insight}</p>

          </div>

        ))}

      </section>

      <section className="bi-card rp-export-section rp-no-print">

        <h3>Download Management Reports</h3>

        <p>
          Export selected analytics for management review and presentations.
        </p>

        <div className="rp-export-grid">

          {[
            {
              name: 'PDF',
              icon: FileText,
              color: '#fb7185',
              description: 'Branded report with charts and insights'
            },
            {
              name: 'Excel',
              icon: Sheet,
              color: '#2dd4bf',
              description: 'Six-sheet analytical workbook'
            },
            {
              name: 'CSV',
              icon: FileBarChart,
              color: '#60a5fa',
              description: 'Selected report table as structured data'
            }
          ].map(item => (

            <button key={item.name}
              className="rp-export-option"
              disabled={!!exporting}
              onClick={() => download(item.name)}>

              <item.icon size={30}
                style={{ color: item.color }} />

              <strong>
                {exporting === item.name
                  ? 'Generating...'
                  : `${item.name} Report`}
              </strong>

              <small>{item.description}</small>

              <Download size={17} />

            </button>

          ))}

          <button className="rp-export-option"
            onClick={() => window.print()}>

            <Printer size={30} color="#a78bfa" />

            <strong>Print Report</strong>

            <small>Print-friendly management report</small>

            <Printer size={17} />

          </button>

        </div>

        {notice && (
          <p className="rp-notice" role="status">{notice}</p>
        )}

      </section>

      <div className="rp-disclaimer">
        Data source: synthetic branch snapshots and initial feedback records.
        Forecasts are simulated, not trained ML predictions.
        Staffing uses the saved productivity and utilization preferences
        from workspace settings.
      </div>

    </div>
  )
}


