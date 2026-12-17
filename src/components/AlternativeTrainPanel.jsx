import clsx from 'clsx'

export default function AlternativeTrainPanel({ value, onChange, riskLevel }) {
  const isUrgent = riskLevel === 'HIGH' || riskLevel === 'CRITICAL'

  return (
    <div className={clsx(
      'card border-2 transition-all duration-300',
      isUrgent ? 'border-amber-700 bg-amber-950' : 'border-slate-800'
    )}>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🔄</span>
        <h2 className="text-base font-semibold text-white">Alternative Train Option</h2>
        {isUrgent && (
          <span className="ml-auto text-xs font-semibold text-amber-400
                           bg-amber-900 border border-amber-700 rounded-full px-2 py-0.5">
            Recommended
          </span>
        )}
      </div>

      <label className="label" htmlFor="alternativeTrain">
        Alternative service details
      </label>
      <input
        id="alternativeTrain"
        type="text"
        className="input-field"
        placeholder="e.g. 15:28 – Platform 4 (via Northgate)"
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      <p className="text-xs text-slate-500 mt-2">
        Enter your backup train details manually. No live timetable data is used.
      </p>

      {isUrgent && value && (
        <div className="mt-4 flex items-center gap-3 bg-amber-900/40 border border-amber-800
                        rounded-xl px-4 py-3 text-sm text-amber-300">
          <span className="text-lg">🚉</span>
          <div>
            <p className="font-semibold text-amber-200">Your alternative:</p>
            <p>{value}</p>
          </div>
        </div>
      )}
    </div>
  )
}

