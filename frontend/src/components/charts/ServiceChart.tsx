import {
  PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { serviceData } from '../../data/dashboardData'

export default function ServiceChart() {
  return (
    <section className="bi-card">
      <div className="bi-card-heading">
        <div>
          <h3>Service Distribution</h3>
          <p>Customer service breakdown</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={290}>
        <PieChart>
          <Pie
            data={serviceData}
            dataKey="value"
            nameKey="name"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={5}
            stroke="none"
          >
            {serviceData.map(item => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Pie>

          <Tooltip
            formatter={value => `${value}%`}
            contentStyle={{
              background: '#101827',
              border: '1px solid #263244',
              borderRadius: 12
            }}
          />

          <Legend iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </section>
  )
}
