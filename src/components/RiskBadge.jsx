import clsx from 'clsx'

const RISK_CONFIG = {
  LOW: {
    label:      'LOW RISK',
    emoji:      '✅',
    glow:       'glow-green',
    border:     'border-green-700',
    bg:         'bg-green-950',
    text:       'text-green-400',
    subtext:    'text-green-600',
    bar:        'bg-green-500',
    barWidth:   'w-1/4',
    description:'Connection is safe.',
  },
  MODERATE: {
    label:      'MODERATE RISK',
    emoji:      '🟡',
    glow:       'glow-yellow',
    border:     'border-yellow-700',
    bg:         'bg-yellow-950',
    text:       'text-yellow-400',
    subtext:    'text-yellow-600',
    bar:        'bg-yellow-500',
    barWidth:   'w-2/4',
    description:'Move promptly on arrival.',
  },
  HIGH: {
    label:      'HIGH RISK',
    emoji:      '🟠',
    glow:       'glow-orange',
    border:     'border-orange-700',
    bg:         'bg-orange-950',
    text:       'text-orange-400',
    subtext:    'text-orange-600',
    bar:        'bg-orange-500',
    barWidth:   'w-3/4',
    description:'Move immediately on arrival.',
  },
  CRITICAL: {
    label:      'CRITICAL',
    emoji:      '🔴',
    glow:       'glow-red',
    border:     'border-red-700',
    bg:         'bg-red-950',
    text:       'text-red-400',
    subtext:    'text-red-600',
    bar:        'bg-red-500',
    barWidth:   'w-full',
    description:'Connection likely missed.',
  },
}

export default function RiskBadge({ riskLevel, crossesMidnight }) {
  const cfg = RISK_CONFIG[riskLevel] ?? RISK_CONFIG.LOW

  return (
    <div className={clsx('card border-2 flex flex-col justify-between', cfg.border, cfg.bg, cfg.glow)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mb-1">
            Connection Risk
          </p>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{cfg.emoji}</span>
            <span className={clsx('text-2xl font-black tracking-tight', cfg.text)}>
              {cfg.label}
            </span>
          </div>
          <p className={clsx('text-sm mt-1', cfg.subtext)}>{cfg.description}</p>
        </div>
      </div>

      {/* Risk bar */}
      <div className="mt-6">
        <div className="w-full bg-slate-800 rounded-full h-2">
          <div className={clsx('h-2 rounded-full transition-all duration-500', cfg.bar, cfg.barWidth)} />
        </div>
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>Low</span>
          <span>Moderate</span>
          <span>High</span>
          <span>Critical</span>
        </div>
      </div>

      {crossesMidnight && (
        <div className="mt-3 flex items-center gap-2 text-xs text-fog-400
                        bg-fog-950 border border-fog-800 rounded-lg px-3 py-2">
          <span>🌙</span>
          <span>Journey crosses midnight — next-day departure applied.</span>
        </div>
      )}
    </div>
  )
}
