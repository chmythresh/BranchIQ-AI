import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

type Props = {
  title: string
  value: string
  change: string
  color: string
  icon: LucideIcon
  index: number
}

export default function KPICard({
  title, value, change, color, icon: Icon, index
}: Props) {
  return (
    <motion.article
      className="bi-kpi"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
    >
      <div className="bi-kpi-top">
        <span>{title}</span>
        <div className="bi-kpi-icon"
          style={{ color, background: `${color}18` }}>
          <Icon size={21} />
        </div>
      </div>

      <strong className="bi-kpi-value">{value}</strong>
      <div className="bi-kpi-change" style={{ color }}>
        {change}
      </div>

      <div className="bi-kpi-glow"
        style={{ background: color }} />
    </motion.article>
  )
}
