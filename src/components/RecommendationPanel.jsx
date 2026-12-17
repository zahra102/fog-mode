import clsx from 'clsx'

const RISK_STYLES = {
  LOW:      { bg: 'bg-green-950',  border: 'border-green-800',  text: 'text-green-300',  icon: '✅' },
  MODERATE: { bg: 'bg-yellow-950', border: 'border-yellow-800', text: 'text-yellow-300', icon: '⚡' },
  HIGH:     { bg: 'bg-orange-950', border: 'border-orange-800', text: 'text-orange-300', icon: '🏃' },
  CRITICAL: { bg: 'bg-red-950',    border: 'border-red-800',    text: 'text-red-300',    icon: '🚨' },
}

export default function RecommendationPanel({ riskLevel, recommendation }) {
  const style = RISK_STYLES[riskLevel] ?? RISK_STYLES.LOW

  return (
    <div className={clsx('rounded-2xl border px-6 py-4 flex items-start gap-4',
                         style.bg, style.border)}>
      <span className="text-2xl mt-0.5 shrink-0">{style.icon}</span>
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">
          Recommendation
        </p>
        <p className={clsx('text-base font-medium leading-relaxed', style.text)}>
          {recommendation ?? 'Enter your journey details to see a recommendation.'}
        </p>
      </div>
    </div>
  )
}
