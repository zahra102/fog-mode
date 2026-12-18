
import { useState } from 'react'

function LiveTrainStatus({ trainNumber, journeyDate, onApplyDelay }) {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchLiveStatus = async () => {
    if (!trainNumber?.trim()) {
      setError('Enter a valid train number in Journey Configuration.')
      return
    }

    if (!journeyDate) {
      setError('Please select your journey date.')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')
    setStatus(null)

    try {
      const response = await fetch(
        `http://localhost:5000/api/trains/${encodeURIComponent(trainNumber.trim())}/live?date=${encodeURIComponent(journeyDate)}`
      )

      const result = await response.json()

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || 'Unable to fetch train status.')
      }

      const train = result.data
      setStatus(train)

      // Validate service date
      const dateMatches = train.startDate === journeyDate

      // Validate delay, including negative values
      const hasValidDelay =
        train.delayMinutes !== null &&
        train.delayMinutes !== undefined &&
        train.delayMinutes !== '' &&
        Number.isFinite(Number(train.delayMinutes))

      // Validate last updated timestamp
      const timestamp = train.lastUpdatedAt
        ? new Date(train.lastUpdatedAt).getTime()
        : NaN

      const ageInMinutes = Number.isFinite(timestamp)
        ? (Date.now() - timestamp) / 60000
        : null

      const isFresh =
        ageInMinutes !== null &&
        ageInMinutes >= 0 &&
        ageInMinutes <= 15

      // Validate live tracking
      const isLive = train.isLive === true

      const canApply =
        isLive &&
        dateMatches &&
        hasValidDelay &&
        isFresh

      if (canApply) {
        onApplyDelay(Number(train.delayMinutes))
        setMessage(
          'Live delay successfully applied to the Delay Simulator.'
        )
      } else {
        setMessage(
          'Live delay could not be applied. Check the service date, tracking status, delay and update time.'
        )
      }
    } catch (err) {
      setError(err.message || 'Could not connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  const hasValidDelay =
    status?.delayMinutes !== null &&
    status?.delayMinutes !== undefined &&
    status?.delayMinutes !== '' &&
    Number.isFinite(Number(status?.delayMinutes))

  const delayColour = hasValidDelay
    ? Number(status.delayMinutes) < 0
      ? 'text-cyan-400'
      : Number(status.delayMinutes) === 0
        ? 'text-emerald-400'
        : 'text-amber-300'
    : 'text-slate-400'

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0b1b2b] p-6 shadow-xl">

      {/* Header */}
      <div className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
          Railway tracking
        </p>

        <h2 className="mt-2 text-2xl font-bold text-white">
          Live Train Status
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Fetch the running information for your incoming train.
        </p>
      </div>

      {/* Selected Train */}
      <div className="rounded-xl border border-white/10 bg-[#071321] p-4">
        <p className="text-xs text-slate-500">
          Selected first train
        </p>

        <p className="mt-1 text-lg font-bold text-white">
          {trainNumber || 'No train number entered'}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          Journey date: {journeyDate}
        </p>
      </div>

      {/* Fetch Button */}
      <button
        onClick={fetchLiveStatus}
        disabled={loading || !trainNumber?.trim()}
        className="mt-4 w-full rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Fetching...' : 'Fetch Live Status →'}
      </button>

      {/* Error Message */}
      {error && (
        <div className="mt-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          ⚠️ {error}
        </div>
      )}

      {/* Success / Validation Message */}
      {message && (
        <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
          {message}
        </div>
      )}

      {/* Live Train Information */}
      {status && (
        <div className="mt-6 rounded-xl border border-white/10 bg-[#071321] p-5">

          <h3 className="text-lg font-bold text-white">
            {status.trainName || 'Train information'}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Train number: {status.trainNumber || trainNumber}
          </p>

          {/* Running Status and Delay */}
          <div className="mt-5 grid grid-cols-2 gap-5">
            <div>
              <p className="text-xs text-slate-500">
                Running status
              </p>

              <p className="mt-1 font-semibold text-emerald-300">
                {status.status || 'Unavailable'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Current delay
              </p>

              <p className={`mt-1 text-xl font-bold ${delayColour}`}>
                {hasValidDelay
                  ? `${Number(status.delayMinutes) > 0 ? '+' : ''}${status.delayMinutes} min`
                  : 'Unavailable'}
              </p>

              {hasValidDelay && (
                <p className="mt-1 text-xs text-slate-400">
                  {Number(status.delayMinutes) < 0
                    ? 'Running early'
                    : Number(status.delayMinutes) === 0
                      ? 'On time'
                      : 'Delayed'}
                </p>
              )}
            </div>
          </div>

          {/* Current Location */}
          {status.currentLocation && (
            <div className="mt-5 rounded-xl bg-white/[0.04] p-4">
              <p className="text-xs text-slate-500">
                Current location
              </p>

              <p className="mt-1 font-semibold text-white">
                {status.currentLocation.stationName || 'Unavailable'}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Station code: {status.currentLocation.stationCode || 'Unavailable'}
              </p>
            </div>
          )}

          {/* Tracking Information */}
          <div className="mt-5 space-y-2 text-xs text-slate-400">
            <p>
              Service date: {status.startDate || 'Unavailable'}
            </p>

            <p>
              Last updated: {status.lastUpdatedAt || 'Unavailable'}
            </p>

            <p>
              Tracking mode: {status.trackingMode || 'Unavailable'}
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <p className="mt-5 text-[11px] leading-5 text-slate-500">
        Live information is provided by RailRadar. Data must be recent,
        date-matched and actively tracked before it is applied.
      </p>

    </section>
  )
}

export default LiveTrainStatus
