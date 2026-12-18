
import { useState, useCallback } from 'react'
import { SAMPLE_JOURNEY } from './data/sampleJourney.js'
import { calculateRisk } from './utils/riskCalculator.js'

import JourneyForm from './components/JourneyForm.jsx'
import DelayInput from './components/DelayInput.jsx'
import RiskBadge from './components/RiskBadge.jsx'
import TransferTimeDisplay from './components/TransferTimeDisplay.jsx'
import RecommendationPanel from './components/RecommendationPanel.jsx'
import AlternativeTrainPanel from './components/AlternativeTrainPanel.jsx'
import LiveTrainStatus from './components/LiveTrainStatus.jsx'

// ─── Journey Validation ───────────────────────────────────────────────────────

const REQUIRED_JOURNEY_FIELDS = [
  'journeyDate',
  'firstTrainNumber',
  'firstTrainName',
  'originStation',
  'originCode',
  'interchangeStation',
  'interchangeCode',
  'firstTrainArrival',
  'connectingTrainNumber',
  'connectingTrainName',
  'destinationStation',
  'destinationCode',
  'connectingDeparture',
]

function validateJourney(journey) {
  // Check required fields
  for (const field of REQUIRED_JOURNEY_FIELDS) {
    if (!String(journey[field] ?? '').trim()) {
      return 'Please complete all journey details before calculating risk.'
    }
  }

  // Validate first train number
  if (!/^\d{5}$/.test(journey.firstTrainNumber.trim())) {
    return 'Please enter a valid 5-digit first train number.'
  }

  // Validate connecting train number
  if (!/^\d{5}$/.test(journey.connectingTrainNumber.trim())) {
    return 'Please enter a valid 5-digit connecting train number.'
  }

  // Validate station codes
  const stationCodes = [
    journey.originCode,
    journey.interchangeCode,
    journey.destinationCode,
  ]

  for (const code of stationCodes) {
    if (!/^[A-Za-z]{2,5}$/.test(code.trim())) {
      return 'Please enter valid station codes (2–5 letters).'
    }
  }

  // Validate actual calendar date
  if (!/^\d{4}-\d{2}-\d{2}$/.test(journey.journeyDate)) {
    return 'Please select a valid journey date.'
  }

  const [year, month, day] = journey.journeyDate.split('-').map(Number)
  const selectedDate = new Date(Date.UTC(year, month - 1, day))

  if (
    selectedDate.getUTCFullYear() !== year ||
    selectedDate.getUTCMonth() !== month - 1 ||
    selectedDate.getUTCDate() !== day
  ) {
    return 'Please enter a valid calendar date.'
  }

  // Reject identical arrival and departure times
  if (journey.firstTrainArrival === journey.connectingDeparture) {
    return 'Arrival and departure times cannot be identical. Please check your schedule.'
  }

  return null
}

// ─── Initial Journey State ────────────────────────────────────────────────────

const INITIAL_STATE = {
  journeyDate: SAMPLE_JOURNEY.journeyDate,

  firstTrainNumber: SAMPLE_JOURNEY.firstTrainNumber,
  firstTrainName: SAMPLE_JOURNEY.firstTrainName,
  originStation: SAMPLE_JOURNEY.originStation,
  originCode: SAMPLE_JOURNEY.originCode,
  interchangeStation: SAMPLE_JOURNEY.interchangeStation,
  interchangeCode: SAMPLE_JOURNEY.interchangeCode,
  firstTrainArrival: SAMPLE_JOURNEY.firstTrainArrival,

  connectingTrainNumber: SAMPLE_JOURNEY.connectingTrainNumber,
  connectingTrainName: SAMPLE_JOURNEY.connectingTrainName,
  destinationStation: SAMPLE_JOURNEY.destinationStation,
  destinationCode: SAMPLE_JOURNEY.destinationCode,
  connectingDeparture: SAMPLE_JOURNEY.connectingDeparture,

  platformTransferTime: SAMPLE_JOURNEY.platformTransferTime,
  currentDelay: SAMPLE_JOURNEY.currentDelay,
  alternativeTrain: SAMPLE_JOURNEY.alternativeTrain,
}

// ─── Main Application ─────────────────────────────────────────────────────────

export default function App() {
  const [journey, setJourney] = useState(INITIAL_STATE)

  const [result, setResult] = useState(() => {
    const validationError = validateJourney(INITIAL_STATE)

    if (validationError) return null

    const calculation = calculateRisk(INITIAL_STATE)
    return calculation.ok ? calculation : null
  })

  const [error, setError] = useState(
    () => validateJourney(INITIAL_STATE)
  )

  // ─── Handle Journey Changes ───────────────────────────────────────────────

  const handleChange = useCallback((field, value) => {
    setJourney(prev => {
      const updated = {
        ...prev,
        [field]: value,
      }

      const validationError = validateJourney(updated)

      if (validationError) {
        setResult(null)
        setError(validationError)
        return updated
      }

      const calculation = calculateRisk(updated)

      if (calculation.ok) {
        setResult(calculation)
        setError(null)
      } else {
        setResult(null)
        setError(calculation.error)
      }

      return updated
    })
  }, [])

  // ─── Reset Journey ───────────────────────────────────────────────────────

  const handleReset = useCallback(() => {
    setJourney(INITIAL_STATE)

    const validationError = validateJourney(INITIAL_STATE)

    if (validationError) {
      setResult(null)
      setError(validationError)
    } else {
      const calculation = calculateRisk(INITIAL_STATE)
      setResult(calculation.ok ? calculation : null)
      setError(calculation.ok ? null : calculation.error)
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#071321] text-white">

      {/* NAVIGATION */}
      <header className="absolute left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#071321]/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">

          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-xl text-slate-950">
              🚆
            </div>

            <div>
              <span className="text-xl font-bold tracking-tight">Fog Mode</span>
              <p className="text-[9px] uppercase tracking-[0.18em] text-slate-400">
                Indian Railways Companion
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-9 text-sm font-medium text-slate-300 md:flex">
            <a href="#journey-planner" className="transition hover:text-emerald-400">Connection</a>
            <a href="#risk-analysis" className="transition hover:text-emerald-400">Risk Analysis</a>
            <a href="#how-it-works" className="transition hover:text-emerald-400">How it works</a>
          </nav>

          <a
            href="#journey-planner"
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold transition hover:border-emerald-400/50 hover:text-emerald-300"
          >
            Plan journey ↗
          </a>

        </div>
      </header>

      {/* HERO */}
      <section className="relative isolate min-h-[760px] overflow-hidden bg-[#071321]">

        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=2200&q=90')",
          }}
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06111e] via-[#071321]/90 to-[#071321]/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071321] via-transparent to-[#071321]/30" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-28 pt-40 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-36 lg:pt-48">

          {/* HERO TEXT */}
          <div className="max-w-2xl">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-emerald-300">
                Intelligent Indian Railways Companion
              </span>
            </div>

            <h1 className="text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Never miss your
              <br />
              <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                next connection.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Train delays happen. Missed connections don't have to.
              Understand your transfer window, predict connection risks
              and make smarter travel decisions across Indian Railways.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#journey-planner"
                className="rounded-xl bg-emerald-400 px-7 py-4 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-1 hover:bg-emerald-300"
              >
                Plan your connection ↗
              </a>

              <a
                href="#how-it-works"
                className="rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
              >
                How it works
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/15 pt-7">
              <div>
                <p className="text-xl font-bold text-white">01</p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">Plan journey</p>
              </div>

              <div>
                <p className="text-xl font-bold text-white">02</p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">Predict delays</p>
              </div>

              <div>
                <p className="text-xl font-bold text-white">03</p>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">Protect connection</p>
              </div>
            </div>

          </div>

          {/* FLOATING JOURNEY PREVIEW */}
          <div className="relative mx-auto w-full max-w-md lg:ml-auto">

            <div className="absolute inset-0 rounded-full bg-emerald-400/10 blur-[100px]" />

            <div className="relative rounded-3xl border border-white/20 bg-[#0b1b2b]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">

              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                    Journey preview
                  </p>
                  <h3 className="mt-2 text-xl font-bold">Your connection</h3>
                </div>

                <span className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold text-emerald-300">
                  SAMPLE
                </span>
              </div>

              <div className="relative mt-7 space-y-7">

                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10 text-lg">
                      🚆
                    </div>
                    <div className="mt-2 h-12 border-l border-dashed border-emerald-400/50" />
                  </div>

                  <div className="flex flex-1 items-start justify-between">
                    <div>
                      <p className="text-xs text-slate-400">First train</p>
                      <p className="mt-1 font-semibold">Arrival</p>
                      <p className="mt-1 text-xs text-slate-500">Interchange station</p>
                    </div>

                    <p className="text-xl font-bold text-white">
                      02:32 <span className="text-xs text-slate-400">PM</span>
                    </p>
                  </div>
                </div>

                <div className="ml-5 rounded-xl border border-amber-400/20 bg-amber-400/[0.08] p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                        Platform transfer
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Change platforms</p>
                    </div>

                    <p className="text-2xl font-black text-amber-300">
                      8 <span className="text-xs font-medium">min</span>
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-400/40 bg-blue-400/10 text-lg">
                    🚆
                  </div>

                  <div className="flex flex-1 items-start justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Connecting train</p>
                      <p className="mt-1 font-semibold">Departure</p>
                      <p className="mt-1 text-xs text-slate-500">Next service</p>
                    </div>

                    <p className="text-xl font-bold text-white">
                      02:55 <span className="text-xs text-slate-400">PM</span>
                    </p>
                  </div>
                </div>

              </div>

              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                <p className="text-xs text-slate-400">Connection window</p>
                <p className="text-xl font-black text-emerald-400">23 minutes</p>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
                <span className="text-xl">🇮🇳</span>
                <div>
                  <p className="text-[9px] uppercase tracking-widest text-slate-500">Designed for</p>
                  <p className="text-sm font-semibold text-white">Indian Railways</p>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#071321] to-transparent" />
      </section>

      {/* PROTOTYPE NOTICE */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 py-6">
          <div className="flex items-center gap-3">
            <span className="text-xl text-amber-300">ⓘ</span>
            <p className="text-xs text-slate-400">
              Live status depends on railway data provider availability.
            </p>
          </div>

          <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Prototype
          </span>
        </div>
      </section>

      {/* ERROR / VALIDATION MESSAGE */}
      {error && (
        <div className="mx-auto mt-6 max-w-7xl px-5 sm:px-8 lg:px-10">
          <div
            role="alert"
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300"
          >
            ⚠️ {error}
          </div>
        </div>
      )}

      {/* JOURNEY PLANNER */}
      <section
        id="journey-planner"
        className="scroll-mt-20 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10"
      >

        <div className="mb-12 max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">
            Plan with confidence
          </p>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Let's plan your journey.
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-400">
            Enter your train timings and transfer requirements.
            Fog Mode will help you understand how much time you have
            before your connecting train departs.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr]">

          <div>
            <JourneyForm
              journey={journey}
              onChange={handleChange}
              onReset={handleReset}
            />
          </div>

          <div className="space-y-10">

            {/* LIVE TRAIN STATUS */}
            <LiveTrainStatus
              trainNumber={journey.firstTrainNumber}
              journeyDate={journey.journeyDate}
              onApplyDelay={val => handleChange('currentDelay', val)}
            />

            {/* MANUAL DELAY SIMULATOR */}
            <div>
              <div className="mb-5 border-b border-white/10 pb-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-400">
                  Delay simulator
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  What if your train is delayed?
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-400">
                  Simulate a delay and see how it affects your connecting journey.
                </p>
              </div>

              <DelayInput
                currentDelay={journey.currentDelay}
                onChange={val => handleChange('currentDelay', val)}
              />
            </div>

          </div>
        </div>
      </section>

      {/* RISK ANALYSIS */}
      <section id="risk-analysis" className="border-y border-white/10 bg-[#0b1928]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">

          <div className="mb-12 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">
              Intelligent analysis
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Will you make your connection?
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              Understand your remaining transfer time and connection risk
              based on your train schedule, platform transfer and delay.
            </p>
          </div>

          {result ? (
            <>
              <div className="grid gap-10 lg:grid-cols-2">
                <RiskBadge
                  riskLevel={result.riskLevel}
                  crossesMidnight={result.crossesMidnight}
                />

                <TransferTimeDisplay
                  availableTransferTime={result.availableTransferTime}
                  effectiveArrival={result.effectiveArrival}
                  windowMins={result.windowMins}
                  currentDelay={journey.currentDelay}
                  platformTransferTime={journey.platformTransferTime}
                />
              </div>

              <div className="mt-12 border-t border-white/10 pt-8">
                <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  Recommended next step
                </p>

                <RecommendationPanel
                  riskLevel={result.riskLevel}
                  recommendation={result.recommendation}
                />
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
              <div className="text-3xl">🚆</div>
              <h3 className="mt-4 text-lg font-bold text-white">
                Complete your journey details
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-400">
                Enter valid train, station and timing information in the
                journey planner. Your connection risk assessment will
                appear automatically once your details are complete.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* ALTERNATIVE JOURNEY */}
      <section id="alternatives" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">

        <div className="mb-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-400">
            Stay one step ahead
          </p>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Always have a backup.
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
            Keep an alternative Indian Railways service in mind
            if your original connection becomes risky.
          </p>
        </div>

        <AlternativeTrainPanel
          value={journey.alternativeTrain}
          onChange={val => handleChange('alternativeTrain', val)}
          riskLevel={result?.riskLevel}
        />

      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-t border-white/10 bg-[#0b1928]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">

          <div className="mb-12 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">
              Simple by design
            </p>

            <h2 className="mt-4 text-3xl font-bold">
              How Fog Mode works
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-400">
              Three simple steps to make smarter connecting train decisions.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                n: '01',
                icon: '🚆',
                title: 'Enter your journey',
                description: 'Add your first train arrival, connecting train departure and platform transfer time.',
              },
              {
                n: '02',
                icon: '⏱️',
                title: 'Check live delays',
                description: 'Fetch available running information or simulate delays to understand their impact.',
              },
              {
                n: '03',
                icon: '✦',
                title: 'Make smarter decisions',
                description: 'Review your risk assessment and recommendations before your next train departs.',
              },
            ].map(item => (
              <div
                key={item.n}
                className="border-t border-white/10 pt-7 transition hover:border-emerald-400/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{item.icon}</span>
                  <span className="text-sm font-bold text-slate-600">{item.n}</span>
                </div>

                <h3 className="mt-7 text-lg font-bold">{item.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#071321]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center lg:px-10">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-xl">
              🚆
            </div>

            <div>
              <p className="text-lg font-bold">Fog Mode</p>
              <p className="text-[10px] text-slate-500">
                Intelligent Indian Railways Connection Predictor
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-slate-400">
            <a href="#journey-planner" className="hover:text-emerald-400">Plan journey</a>
            <a href="#risk-analysis" className="hover:text-emerald-400">Risk analysis</a>
            <a href="#alternatives" className="hover:text-emerald-400">Alternatives</a>
            <a href="#how-it-works" className="hover:text-emerald-400">How it works</a>
          </div>

          <p className="text-[10px] text-slate-600">
            Prototype · Live status subject to provider availability
          </p>

        </div>

        <div className="border-t border-white/5 py-4 text-center text-[10px] text-slate-600">
          Fog Mode © 2026 · Built for smarter Indian railway connections.
        </div>
      </footer>

    </div>
  )
}
