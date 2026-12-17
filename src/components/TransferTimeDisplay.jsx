
import clsx from 'clsx'

function getTimeColour(mins) {
  if (mins === null || mins === undefined) return 'text-slate-400'
  if (mins >= 15) return 'text-green-400'
  if (mins >= 8) return 'text-yellow-400'
  if (mins >= 1) return 'text-orange-400'
  return 'text-red-400'
}

export default function TransferTimeDisplay({
  availableTransferTime,
  effectiveArrival,
  windowMins,
  currentDelay,
  platformTransferTime,
}) {
  const colour = getTimeColour(availableTransferTime)
  const missed = availableTransferTime !== undefined && availableTransferTime <= 0
  const absTime = Math.abs(availableTransferTime ?? 0)

  return (
    <div className="card space-y-4">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">
        Transfer Time Analysis
      </p>

      {/* Big number */}
      <div className="flex items-end gap-2">
        <span className={clsx('text-6xl font-black tabular-nums leading-none', colour)}>
          {missed ? `-${absTime}` : (availableTransferTime ?? '--')}
        </span>
        <span className="text-slate-400 text-xl mb-1">min</span>
      </div>

      <p className="text-sm text-slate-400">
        {missed
          ? `Connection missed by ${absTime} minute${absTime !== 1 ? 's' : ''}`
          : 'Available transfer time'}
      </p>

      {/* Breakdown */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <Row
          label="Connection window"
          value={`${windowMins ?? '--'} min`}
        />

        <Row
          label="Platform transfer"
          value={`− ${platformTransferTime ?? '--'} min`}
        />

        {currentDelay > 0 && (
          <Row
            label="Current delay"
            value={`− ${currentDelay} min`}
            highlight
          />
        )}

        <Row
          label="Effective arrival"
          value={effectiveArrival ?? '--:--'}
        />
      </div>
    </div>
  )
}

function Row({ label, value, note, highlight }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-slate-500">{label}</span>

      <span className={clsx(
        'font-medium tabular-nums',
        highlight ? 'text-orange-400' : 'text-slate-300'
      )}>
        {value}
        {note && (
          <span className="text-slate-600 text-xs ml-1">
            ({note})
          </span>
        )}
      </span>
    </div>
  )
}
