
export default function JourneyForm({ journey, onChange, onReset }) {
  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0b1726] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10"

  const labelClass =
    "mb-2 block text-xs font-medium text-slate-400"

  const update = (field, value) => onChange(field, value)

  return (
    <section className="space-y-8">
      {/* Section heading */}
      <div className="flex items-center justify-between border-b border-white/10 pb-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            Journey configuration
          </p>
          <h3 className="mt-2 text-xl font-bold text-white">
            Your train details
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Enter both trains involved in your connection.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
        >
          ↺ Reset
        </button>
      </div>

      {/* Journey date */}
      <div>
        <label className={labelClass} htmlFor="journeyDate">
          JOURNEY DATE
        </label>
        <input
          id="journeyDate"
          type="date"
          className={inputClass}
          value={journey.journeyDate || ""}
          onChange={(e) => update("journeyDate", e.target.value)}
        />
        <p className="mt-2 text-[10px] text-slate-500">
          Select the date of your Indian Railways journey.
        </p>
      </div>

      {/* First train */}
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10">
            🚆
          </div>
          <div>
            <p className="text-sm font-bold text-white">First train</p>
            <p className="text-[10px] text-emerald-400">Incoming service</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="firstTrainNumber">
              TRAIN NUMBER
            </label>
            <input
              id="firstTrainNumber"
              className={inputClass}
              placeholder="e.g. 12001"
              value={journey.firstTrainNumber || ""}
              onChange={(e) => update("firstTrainNumber", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="firstTrainName">
              TRAIN NAME
            </label>
            <input
              id="firstTrainName"
              className={inputClass}
              placeholder="Train name"
              value={journey.firstTrainName || ""}
              onChange={(e) => update("firstTrainName", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="originStation">
              ORIGIN STATION
            </label>
            <input
              id="originStation"
              className={inputClass}
              placeholder="New Delhi"
              value={journey.originStation || ""}
              onChange={(e) => update("originStation", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="originCode">
              STATION CODE
            </label>
            <input
              id="originCode"
              className={inputClass}
              placeholder="NDLS"
              value={journey.originCode || ""}
              onChange={(e) =>
                update("originCode", e.target.value.toUpperCase())
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="interchangeStation">
              INTERCHANGE STATION
            </label>
            <input
              id="interchangeStation"
              className={inputClass}
              placeholder="Kanpur Central"
              value={journey.interchangeStation || ""}
              onChange={(e) => update("interchangeStation", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="interchangeCode">
              STATION CODE
            </label>
            <input
              id="interchangeCode"
              className={inputClass}
              placeholder="CNB"
              value={journey.interchangeCode || ""}
              onChange={(e) =>
                update("interchangeCode", e.target.value.toUpperCase())
              }
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="firstTrainArrival">
            SCHEDULED ARRIVAL AT INTERCHANGE
          </label>
          <input
            id="firstTrainArrival"
            type="time"
            className={inputClass}
            value={journey.firstTrainArrival || ""}
            onChange={(e) => update("firstTrainArrival", e.target.value)}
          />
        </div>
      </div>

      {/* Platform transfer */}
      <div className="border-y border-amber-400/15 py-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Platform transfer
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              Estimated time to change platforms
            </p>
          </div>

          <div className="text-right">
            <span className="text-3xl font-black tabular-nums text-amber-300">
              {journey.platformTransferTime}
            </span>
            <span className="ml-1 text-xs text-amber-300">min</span>
          </div>
        </div>

        <input
          id="platformTransferTime"
          aria-label="Platform transfer time in minutes"
          type="range"
          min="1"
          max="30"
          step="1"
          className="mt-5 h-2 w-full cursor-pointer accent-amber-400"
          value={journey.platformTransferTime}
          onChange={(e) =>
            update("platformTransferTime", Number(e.target.value))
          }
        />

        <div className="mt-2 flex justify-between text-[10px] text-slate-500">
          <span>1 min · Quick transfer</span>
          <span>30 min · Longer transfer</span>
        </div>
      </div>

      {/* Connecting train */}
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/10">
            🚆
          </div>
          <div>
            <p className="text-sm font-bold text-white">Connecting train</p>
            <p className="text-[10px] text-blue-400">Your onward service</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="connectingTrainNumber">
              TRAIN NUMBER
            </label>
            <input
              id="connectingTrainNumber"
              className={inputClass}
              placeholder="e.g. 12002"
              value={journey.connectingTrainNumber || ""}
              onChange={(e) =>
                update("connectingTrainNumber", e.target.value)
              }
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="connectingTrainName">
              TRAIN NAME
            </label>
            <input
              id="connectingTrainName"
              className={inputClass}
              placeholder="Train name"
              value={journey.connectingTrainName || ""}
              onChange={(e) => update("connectingTrainName", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="destinationStation">
              DESTINATION
            </label>
            <input
              id="destinationStation"
              className={inputClass}
              placeholder="Lucknow"
              value={journey.destinationStation || ""}
              onChange={(e) => update("destinationStation", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="destinationCode">
              STATION CODE
            </label>
            <input
              id="destinationCode"
              className={inputClass}
              placeholder="LKO"
              value={journey.destinationCode || ""}
              onChange={(e) =>
                update("destinationCode", e.target.value.toUpperCase())
              }
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="connectingDeparture">
            SCHEDULED DEPARTURE
          </label>
          <input
            id="connectingDeparture"
            type="time"
            className={inputClass}
            value={journey.connectingDeparture || ""}
            onChange={(e) => update("connectingDeparture", e.target.value)}
          />
        </div>
      </div>
    </section>
  )
}
