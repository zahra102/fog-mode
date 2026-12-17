
import { useState, useCallback } from 'react'
import { SAMPLE_JOURNEY } from './data/sampleJourney.js'
import { calculateRisk } from './utils/riskCalculator.js'
import Header from './components/Header.jsx'
import JourneyForm from './components/JourneyForm.jsx'
import DelayInput from './components/DelayInput.jsx'
import RiskBadge from './components/RiskBadge.jsx'
import TransferTimeDisplay from './components/TransferTimeDisplay.jsx'
import RecommendationPanel from './components/RecommendationPanel.jsx'
import AlternativeTrainPanel from './components/AlternativeTrainPanel.jsx'

const INITIAL_STATE = {
  firstTrainArrival: SAMPLE_JOURNEY.firstTrainArrival,
  connectingDeparture: SAMPLE_JOURNEY.connectingDeparture,
  platformTransferTime: SAMPLE_JOURNEY.platformTransferTime,
  currentDelay: SAMPLE_JOURNEY.currentDelay,
  alternativeTrain: SAMPLE_JOURNEY.alternativeTrain,
}

export default function App() {
  const [journey, setJourney] = useState(INITIAL_STATE)
  const [result, setResult] = useState(() => calculateRisk(INITIAL_STATE))
  const [error, setError] = useState(null)

  const handleChange = useCallback((field, value) => {
    setJourney(prev => {
      const updated = { ...prev, [field]: value }
      const calc = calculateRisk(updated)

      if (calc.ok) {
        setResult(calc)
        setError(null)
      } else {
        setError(calc.error)
      }

      return updated
    })
  }, [])

  const handleReset = useCallback(() => {
    setJourney(INITIAL_STATE)
    setResult(calculateRisk(INITIAL_STATE))
    setError(null)
  }, [])

  return (
    <div className="min-h-screen bg-slate-950">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Sample data notice */}
        <div className="flex items-center gap-3 bg-fog-950 border border-fog-800
                        rounded-xl px-4 py-3 text-sm text-fog-300">
          <span className="text-lg">ℹ️</span>
          <span>
            <strong className="text-fog-200">Sample data loaded.</strong>{' '}
            This app uses manually entered journey data only.
            No live railway data or real-time train tracking is used.
          </span>
        </div>

        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-3 bg-red-950 border border-red-800
                          rounded-xl px-4 py-3 text-sm text-red-300">
            <span className="text-lg">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Risk badge + Transfer time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <RiskBadge
            riskLevel={result?.riskLevel}
            crossesMidnight={result?.crossesMidnight}
          />

          <TransferTimeDisplay
            availableTransferTime={result?.availableTransferTime}
            effectiveArrival={result?.effectiveArrival}
            windowMins={result?.windowMins}
            currentDelay={journey.currentDelay}
            platformTransferTime={journey.platformTransferTime}
          />
        </div>

        {/* Recommendation */}
        <RecommendationPanel
          riskLevel={result?.riskLevel}
          recommendation={result?.recommendation}
        />

        {/* Journey form + Delay input */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <JourneyForm
            journey={journey}
            onChange={handleChange}
            onReset={handleReset}
          />

          <DelayInput
            currentDelay={journey.currentDelay}
            onChange={val => handleChange('currentDelay', val)}
          />
        </div>

        {/* Alternative train */}
        <AlternativeTrainPanel
          value={journey.alternativeTrain}
          onChange={val => handleChange('alternativeTrain', val)}
          riskLevel={result?.riskLevel}
        />

      </main>

      <footer className="text-center text-slate-600 text-xs py-8 border-t border-slate-900">
        Fog Mode – Train Connection Risk Predictor &nbsp;·&nbsp;
        Sample data only &nbsp;·&nbsp; No live railway data used
      </footer>
    </div>
  )
}
