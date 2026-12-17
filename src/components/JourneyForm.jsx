export default function JourneyForm({ journey, onChange, onReset }) {
  return (
    <div className="card space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          🗓️ Journey Details
        </h2>
        <button onClick={onReset} className="btn-secondary text-xs px-3 py-1.5">
          Reset to Sample
        </button>
      </div>

      {/* First train arrival */}
      <div>
        <label className="label" htmlFor="firstTrainArrival">
          First Train Arrival
        </label>
        <input
          id="firstTrainArrival"
          type="time"
          className="input-field"
          value={journey.firstTrainArrival}
          onChange={e => onChange('firstTrainArrival', e.target.value)}
        />
        <p className="text-xs text-slate-500 mt-1">
          Scheduled arrival time of your first train
        </p>
      </div>

      {/* Connecting train departure */}
      <div>
        <label className="label" htmlFor="connectingDeparture">
          Connecting Train Departure
        </label>
        <input
          id="connectingDeparture"
          type="time"
          className="input-field"
          value={journey.connectingDeparture}
          onChange={e => onChange('connectingDeparture', e.target.value)}
        />
        <p className="text-xs text-slate-500 mt-1">
          Scheduled departure of your connecting train
        </p>
      </div>

      {/* Platform transfer time */}
      <div>
        <label className="label" htmlFor="platformTransferTime">
          Platform Transfer Time
          <span className="ml-2 text-fog-400 font-semibold">
            {journey.platformTransferTime} min
          </span>
        </label>
        <input
          id="platformTransferTime"
          type="range"
          min="1"
          max="30"
          step="1"
          className="w-full accent-fog-500 cursor-pointer"
          value={journey.platformTransferTime}
          onChange={e => onChange('platformTransferTime', Number(e.target.value))}
        />
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>1 min</span>
          <span>30 min</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Time needed to walk between platforms
        </p>
      </div>
    </div>
  )
}
