
import clsx from 'clsx'

const RISK_CONFIG = {
  LOW: {
    label: 'Low Risk',
    emoji: '✓',
    description: 'Your connection looks comfortable.',
    advice: 'You have enough time to make your connection.',
    color: 'text-emerald-400',
    glow: 'shadow-emerald-500/10',
    border: 'border-emerald-500/30',
    background: 'from-emerald-500/15 to-emerald-950/20',
    dot: 'bg-emerald-400',
    active: 'bg-emerald-400',
    index: 0,
  },
  MODERATE: {
    label: 'Moderate Risk',
    emoji: '!',
    description: 'Your transfer window is getting tight.',
    advice: 'Keep your belongings ready and move promptly.',
    color: 'text-amber-400',
    glow: 'shadow-amber-500/10',
    border: 'border-amber-500/30',
    background: 'from-amber-500/15 to-amber-950/20',
    dot: 'bg-amber-400',
    active: 'bg-amber-400',
    index: 1,
  },
  HIGH: {
    label: 'High Risk',
    emoji: '!',
    description: 'There is limited time for your transfer.',
    advice: 'Prepare to move immediately when your train arrives.',
    color: 'text-orange-400',
    glow: 'shadow-orange-500/10',
    border: 'border-orange-500/30',
    background: 'from-orange-500/15 to-orange-950/20',
    dot: 'bg-orange-400',
    active: 'bg-orange-400',
    index: 2,
  },
  CRITICAL: {
    label: 'Critical Risk',
    emoji: '×',
    description: 'You may miss your connecting train.',
    advice: 'Consider an alternative connection immediately.',
    color: 'text-red-400',
    glow: 'shadow-red-500/10',
    border: 'border-red-500/30',
    background: 'from-red-500/15 to-red-950/20',
    dot: 'bg-red-400',
    active: 'bg-red-400',
    index: 3,
  },
}

const LEVELS = ['LOW', 'MODERATE', 'HIGH', 'CRITICAL']

export default function RiskBadge({ riskLevel, crossesMidnight }) {
  const cfg = RISK_CONFIG[riskLevel] ?? RISK_CONFIG.LOW

  return (
    <section
      className={clsx(
        'relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6',
        'min-h-[230px] shadow-xl transition-all duration-500',
        cfg.background,
        cfg.border,
        cfg.glow
      )}
    >
      {/* Decorative background */}
      <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/[0.03] blur-2xl pointer-events-none" />
      <div className="absolute right-10 top-16 h-24 w-24 rounded-full bg-white/[0.025] blur-2xl pointer-events-none" />

      <div className="relative z-10 flex h-full flex-col justify-between gap-7">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
              Intelligent assessment
            </p>
            <h3 className="mt-1 text-lg font-semibold text-white">
              Connection risk
            </h3>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/40 px-3 py-1.5">
            <span className={clsx('h-2 w-2 rounded-full animate-pulse', cfg.dot)} />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Live simulation
            </span>
          </div>
        </div>

        {/* Main risk status */}
        <div className="flex items-center gap-4">
          <div
            className={clsx(
              'flex h-[68px] w-[68px] shrink-0 items-center justify-center',
              'rounded-2xl border border-white/10 bg-slate-950/40',
              cfg.color
            )}
          >
            <span className="text-4xl font-bold">
              {cfg.emoji}
            </span>
          </div>

          <div className="min-w-0">
            <p className={clsx('text-3xl font-black tracking-tight', cfg.color)}>
              {cfg.label}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {cfg.description}
            </p>
          </div>
        </div>

        {/* Risk scale */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Risk classification
            </span>
            <span className={clsx('text-xs font-bold', cfg.color)}>
              {cfg.index + 1} / 4
            </span>
          </div>

          <div className="flex gap-2" role="meter"
            aria-label={`Connection risk: ${cfg.label}`}
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={cfg.index + 1}
          >
            {LEVELS.map((level, index) => {
              const active = index <= cfg.index
              const levelCfg = RISK_CONFIG[level]

              return (
                <div
                  key={level}
                  className={clsx(
                    'h-2 flex-1 rounded-full transition-all duration-700',
                    active ? levelCfg.active : 'bg-slate-700/70',
                    active && index === cfg.index && 'shadow-[0_0_12px_currentColor]'
                  )}
                />
              )
            })}
          </div>

          <div className="mt-2 flex justify-between text-[9px] font-medium uppercase tracking-wider text-slate-500">
            <span>Safe</span>
            <span>Moderate</span>
            <span>High</span>
            <span>Critical</span>
          </div>
        </div>

        {/* Recommendation */}
        <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-slate-950/30 p-3">
          <span className={clsx('mt-0.5 text-sm', cfg.color)}>✦</span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Assessment insight
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {cfg.advice}
            </p>
          </div>
        </div>

        {/* Midnight notice */}
        {crossesMidnight && (
          <div className="flex items-center gap-3 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-3 py-3">
            <span className="text-xl">🌙</span>
            <div>
              <p className="text-xs font-semibold text-indigo-300">
                Overnight journey
              </p>
              <p className="mt-0.5 text-[10px] text-indigo-200/70">
                Your connecting departure is on the following day.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
