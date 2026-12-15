import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { demandData } from '../../data/dashboardData'

export default function DemandChart() {
  return (
    <section className="bi-card">
      <div className="bi-card-heading">
        <div>
          <h3>Customer Demand Forecast</h3>
          <p>Actual vs predicted customer visits</p>
        </div>
        <span className="bi-tag">DEMO FORECAST</span>
      </div>

      <ResponsiveContainer width="100%" height={290}>
        <AreaChart data={demandData}>
          <defs>
            <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="#243044" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
          <YAxis stroke="#64748b" fontSize={12} />

          <Tooltip contentStyle={{
            background: '#101827',
            border: '1px solid #263244',
            borderRadius: 12,
            color: '#ffffff'
          }} />

          <Legend />

          <Area type="monotone" dataKey="actual"
            name="Actual visits" stroke="#2dd4bf"
            strokeWidth={3} fill="url(#actualGradient)" />

          <Area type="monotone" dataKey="predicted"
            name="Predicted visits" stroke="#a78bfa"
            strokeWidth={2} strokeDasharray="6 5"
            fill="transparent" />
        </AreaChart>
      </ResponsiveContainer>
    </section>
  )
}
