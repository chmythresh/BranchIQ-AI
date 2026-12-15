
import { motion } from 'framer-motion'
import {
  Landmark, ArrowUpRight, ArrowRight, Activity,
  BrainCircuit, Users, ShieldCheck, Globe2,
  BarChart3, Layers3, Sparkles
} from 'lucide-react'
import './App.css'

const features = [
  {
    icon: BrainCircuit,
    title: 'Predictive Intelligence',
    description: 'Anticipate customer demand before congestion occurs.'
  },
  {
    icon: Users,
    title: 'Workforce Optimization',
    description: 'Allocate the right staff to the right service counters.'
  },
  {
    icon: Layers3,
    title: 'Branch Digital Twin',
    description: 'Simulate operational decisions before implementing them.'
  },
  {
    icon: BarChart3,
    title: 'Experience Analytics',
    description: 'Transform customer feedback into actionable insights.'
  }
]

function App() {
  return (
    <div className="site">
      <nav className="navbar">
        <a href="#" className="brand">
          <div className="brand-icon"><Landmark size={23} /></div>
          BranchIQ<span>AI</span>
        </a>

        <div className="nav-links">
          <a href="#platform">Platform</a>
          <a href="#intelligence">Intelligence</a>
          <a href="#technology">Technology</a>
        </div>

        <a className="nav-button" href="#platform">
          Explore platform <ArrowUpRight size={16} />
        </a>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-glow" />

          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="eyebrow">
              <Sparkles size={15} />
              THE FUTURE OF BANKING INTELLIGENCE
            </div>

            <h1>
              Banking operations.
              <br />
              <span>Reimagined by AI.</span>
            </h1>

            <p>
              Predict customer demand, optimize branch operations
              and deliver exceptional banking experiences with
              one intelligent platform.
            </p>

            <div className="hero-actions">
              <a href="#platform" className="primary-button">
                Discover BranchIQ <ArrowRight size={18} />
              </a>
              <a href="#intelligence" className="secondary-button">
                Explore intelligence
              </a>
            </div>

            <div className="trust">
              <ShieldCheck size={17} />
              Privacy-first architecture
              <span>·</span>
              AI-powered decision support
            </div>
          </motion.div>

          <motion.div
            className="visual"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2 }}
          >
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />

            <div className="core">
              <Landmark size={58} strokeWidth={1.3} />
              <small>BRANCHIQ CORE</small>
            </div>

            <div className="floating-card card-one">
              <Activity size={20} />
              <div>
                <small>Demand forecast</small>
                <strong>AI Intelligence</strong>
              </div>
            </div>

            <div className="floating-card card-two">
              <Globe2 size={20} />
              <div>
                <small>Connected branches</small>
                <strong>Network Insights</strong>
              </div>
            </div>

            <div className="floating-card card-three">
              <Users size={20} />
              <div>
                <small>Customer experience</small>
                <strong>Smart Operations</strong>
              </div>
            </div>

            <div className="visual-caption">
              INTELLIGENT BRANCH NETWORK
            </div>
          </motion.div>
        </section>

        <section className="metrics" id="platform">
          {[
            ['25', 'Demo branches'],
            ['100K', 'Target visit records'],
            ['12', 'Planned intelligent modules'],
            ['24/7', 'Designed monitoring']
          ].map(([value, label]) => (
            <div className="metric" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </section>

        <section className="features" id="intelligence">
          <div className="section-heading">
            <div className="eyebrow">INTELLIGENCE AT EVERY LEVEL</div>
            <h2>More than a banking dashboard.</h2>
            <p>
              A unified platform designed to turn operational
              complexity into intelligent decisions.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature, index) => (
              <motion.article
                className="feature-card"
                key={feature.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
                whileHover={{ y: -6 }}
              >
                <div className="feature-icon">
                  <feature.icon size={25} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="technology" id="technology">
          <div className="eyebrow">ENGINEERED FOR INTELLIGENCE</div>
          <h2>Built with modern technology.</h2>
          <div className="tech-stack">
            {[
              'React', 'TypeScript', 'FastAPI',
              'PostgreSQL', 'XGBoost', 'Redis', 'Docker'
            ].map(tech => <span key={tech}>{tech}</span>)}
          </div>
        </section>
      </main>

      <footer>
        <div className="brand">
          <Landmark size={22} /> BranchIQ<span>AI</span>
        </div>
        <p>Intelligent banking starts here.</p>
        <small>Developed by Challa Mythresh · 2026</small>
      </footer>
    </div>
  )
}

export default App
