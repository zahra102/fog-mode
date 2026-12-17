export default function DelayInput({ currentDelay, onChange }) {
  const delayColour =
    currentDelay === 0  ? 'text-green-400'  :
    currentDelay <= 5   ? 'text-yellow-400' :
    currentDelay <= 15  ? 'text-orange-400' :
                          'text-red-400'

  return (
    <div className="card space-y-5">
      <h2 className="text-base font-semibold text-white flex items-center gap-2">
        ⏱️ Current Delay
      </h2>

      {/* Large delay display */}
      <div className="flex items-center justify-center py-4">
        <div className="text-center">
          <span className={`text-6xl font-black tabular-nums ${delayColour}`}>
            {currentDelay}
          </span>
          <span className="text-slate-400 text-xl ml-2">min</span>
          {currentDelay === 0 && (
            <p className="text-green-400 text-sm mt-1 font-medium">On time</p>
          )}
          {currentDelay > 0 && (
            <p className={`text-sm mt-1 font-medium ${delayColour}`}>
              Delayed
            </p>
          )}
        </div>
      </div>

      {/* Slider */}
      <div>
        <input
          type="range"
          min="0"
          max="60"
          step="1"
          className="w-full accent-fog-500 cursor-pointer"
          value={currentDelay}
          onChange={e => onChange(Number(e.target.value))}
        />
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>0 min</span>
          <span>60 min</span>
        </div>
      </div>

      {/* Manual input */}
      <div>
        <label className="label" htmlFor="delayManual">
          Or enter manually
        </label>
        <div className="flex gap-2">
          <input
            id="delayManual"
            type="number"
            min="0"
            max="999"
            className="input-field"
            value={currentDelay}
            onChange={e => {
              const v = Math.max(0, Number(e.target.value))
              onChange(v)
            }}
          />
          <span className="flex items-center text-slate-400 text-sm px-2">min</span>
        </div>
      </div>

      {/* Quick presets */}
      <div>
        <p className="label">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {[0, 5, 10, 15, 20, 30].map(preset => (
            <button
              key={preset}
              onClick={() => onChange(preset)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-150
                ${currentDelay === preset
                  ? 'bg-fog-600 border-fog-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
            >
              {preset === 0 ? 'On time' : `+${preset}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
