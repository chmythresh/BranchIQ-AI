import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { queueData } from '../../data/dashboardData'

export default function QueueChart() {
  return (
    <section className="bi-card">
      <div className="bi-card-heading">
        <div>
          <h3>Queue Monitoring</h3>
          <p>Simulated hourly customer waiting volume</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={queueData}>
          <CartesianGrid stroke="#243044" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
          <YAxis stroke="#64748b" fontSize={11} />

          <Tooltip contentStyle={{
            background: '#101827',
            border: '1px solid #263244',
            borderRadius: 12
          }} />

          <Bar dataKey="waiting" name="Waiting customers" radius={[6,6,0,0]}>
            {queueData.map(item => (
              <Cell key={item.time}
                fill={item.waiting >= 45 ? '#fb7185' : '#2dd4bf'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
