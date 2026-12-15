import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid,
  Tooltip, Legend, Cell
} from 'recharts'

import type { ReportData, ReportType } from './reportEngine'

const tooltipStyle = {
  backgroundColor: '#101827',
  border: '1px solid #334155',
  borderRadius: '10px',
  color: '#e2e8f0'
}

export default function ReportCharts({
  report, type
}: {
  report: ReportData
  type: ReportType
}) {

  const data = report.rows

  const isWorkforce = type === 'Workforce Analysis'
  const isCustomer = type === 'Customer Experience'

  return (
    <div className="rp-chart-grid">

      <section className="bi-card rp-chart">

        <h3>
          {isWorkforce ? 'Workforce Capacity Comparison'
            : isCustomer ? 'Customer Satisfaction'
            : 'Branch Capacity Utilization'}
        </h3>

        <p>Selected branch network analysis</p>

        <ResponsiveContainer width="100%" height={300}>

          <BarChart data={data}
            margin={{ top: 20, right: 10, left: 0, bottom: 20 }}>

            <CartesianGrid strokeDasharray="3 3"
              stroke="#263244" vertical={false} />

            <XAxis dataKey="city"
              tick={{ fill: '#94a3b8', fontSize: 10 }} />

            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }} />

            <Tooltip contentStyle={tooltipStyle} />

            <Legend />

            {isWorkforce ? (
              <>
                <Bar dataKey="staff" name="Current Staff"
                  fill="#a78bfa" radius={[5, 5, 0, 0]} />

                <Bar dataKey="requiredStaff" name="Required Staff"
                  fill="#2dd4bf" radius={[5, 5, 0, 0]} />
              </>
            ) : (
              <Bar
                dataKey={isCustomer ? 'satisfaction' : 'load'}
                name={isCustomer ? 'Satisfaction (%)' : 'Capacity (%)'}
                radius={[6, 6, 0, 0]}>

                {data.map(b => (
                  <Cell key={b.id}
                    fill={isCustomer ? '#2dd4bf'
                      : b.load >= 90 ? '#fb7185'
                      : b.load >= 80 ? '#fbbf24'
                      : '#2dd4bf'} />
                ))}

              </Bar>
            )}

          </BarChart>

        </ResponsiveContainer>

      </section>

      <section className="bi-card rp-chart">

        <h3>Predictive Demand Trend</h3>

        <p>{report.days}-day synthetic customer demand forecast</p>

        <ResponsiveContainer width="100%" height={300}>

          <LineChart data={report.trend}
            margin={{ top: 20, right: 10, left: 0, bottom: 20 }}>

            <CartesianGrid strokeDasharray="3 3"
              stroke="#263244" vertical={false} />

            <XAxis dataKey="date"
              tick={{ fill: '#94a3b8', fontSize: 10 }} />

            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }} />

            <Tooltip contentStyle={tooltipStyle} />

            <Legend />

            <Line type="monotone"
              dataKey="predicted"
              name="Predicted Customers"
              stroke="#a78bfa"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
              isAnimationActive={false} />

          </LineChart>

        </ResponsiveContainer>

      </section>

    </div>
  )
}
