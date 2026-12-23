import {
  TrendingUp, Users, Building2,
  Heart, Activity, Smartphone,
  ArrowUpRight, GitCompare
} from 'lucide-react'

const prompts = [
  {
    title: 'Branch Risk Analysis',
    question: 'Which branch is overloaded?',
    icon: Building2
  },
  {
    title: 'Workforce Planning',
    question: 'How many staff are needed for 800 customers?',
    icon: Users
  },
  {
    title: 'Demand Forecasting',
    question: 'Show the demand forecast for the next 7 days.',
    icon: TrendingUp
  },
  {
    title: 'Branch Comparison',
    question: 'Compare Vijayawada and Hyderabad branches.',
    icon: GitCompare
  },
  {
    title: 'Customer Experience',
    question: 'Analyze customer feedback and complaints.',
    icon: Heart
  },
  {
    title: 'What-if Simulation',
    question: 'What if customer demand increases by 30%?',
    icon: Activity
  },
  {
    title: 'Digital Alternatives',
    question: 'Suggest digital banking alternatives.',
    icon: Smartphone
  },
  {
    title: 'Queue Optimization',
    question: 'How can we reduce customer waiting time?',
    icon: Activity
  }
]

export default function SuggestedPrompts({
  onSelect
}: { onSelect: (question: string) => void }) {

  return (
    <div className="cp-prompt-grid">

      {prompts.map(prompt => (
        <button
          key={prompt.title}
          className="cp-prompt"
          onClick={() => onSelect(prompt.question)}
        >

          <div className="cp-prompt-top">
            <prompt.icon size={23} />
            <ArrowUpRight size={16} />
          </div>

          <strong>{prompt.title}</strong>
          <p>{prompt.question}</p>

        </button>
      ))}

    </div>
  )
}
