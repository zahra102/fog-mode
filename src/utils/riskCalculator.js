
import { RISK_THRESHOLDS, RISK_LEVELS } from '../data/sampleJourney.js'

// ─── Constants ────────────────────────────────────────────────────────────────
const MINUTES_IN_DAY = 24 * 60

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Validates a time string in HH:MM format.
 */
export function isValidTimeString(timeStr) {
  if (typeof timeStr !== 'string') return false

  const match = timeStr.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return false

  const hours = Number(match[1])
  const minutes = Number(match[2])

  return (
    hours >= 0 &&
    hours <= 23 &&
    minutes >= 0 &&
    minutes <= 59
  )
}

/**
 * Converts HH:MM into minutes since midnight.
 */
export function timeToMinutes(timeStr) {
  if (!isValidTimeString(timeStr)) return null

  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Converts minutes into HH:MM format.
 * Handles midnight overflow.
 */
export function minutesToTime(totalMinutes) {
  if (
    typeof totalMinutes !== 'number' ||
    !Number.isFinite(totalMinutes)
  ) {
    return '--:--'
  }

  if (totalMinutes < 0) return '--:--'

  const wrapped = totalMinutes % MINUTES_IN_DAY
  const hours = Math.floor(wrapped / 60)
  const minutes = wrapped % 60

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/**
 * Calculates the connection window.
 * Handles overnight connections.
 * Identical times return zero.
 */
export function calculateWindow(arrivalMins, departureMins) {
  const window = departureMins - arrivalMins

  if (window < 0) {
    return window + MINUTES_IN_DAY
  }

  return window
}

// ─── Core Risk Calculation ────────────────────────────────────────────────────

export function calculateRisk({
  firstTrainArrival,
  connectingDeparture,
  platformTransferTime,
  currentDelay,
}) {
  // Validate arrival time
  if (!isValidTimeString(firstTrainArrival)) {
    return {
      ok: false,
      error: 'Invalid first train arrival time.',
    }
  }

  // Validate connecting train departure
  if (!isValidTimeString(connectingDeparture)) {
    return {
      ok: false,
      error: 'Invalid connecting train departure time.',
    }
  }

  // Validate platform transfer time
  if (
    platformTransferTime === '' ||
    platformTransferTime === null ||
    platformTransferTime === undefined ||
    !Number.isFinite(Number(platformTransferTime)) ||
    Number(platformTransferTime) < 0
  ) {
    return {
      ok: false,
      error: 'Platform transfer time must be a non-negative number.',
    }
  }

  // Validate current delay.
  // Negative values are allowed because a train can run early.
  if (
    currentDelay === '' ||
    currentDelay === null ||
    currentDelay === undefined ||
    !Number.isFinite(Number(currentDelay))
  ) {
    return {
      ok: false,
      error: 'Current delay must be a valid number.',
    }
  }

  const transfer = Number(platformTransferTime)
  const delay = Number(currentDelay)

  // Time calculations
  const arrivalMins = timeToMinutes(firstTrainArrival)
  const departureMins = timeToMinutes(connectingDeparture)

  const windowMins = calculateWindow(
    arrivalMins,
    departureMins
  )

  const crossesMidnight = departureMins < arrivalMins

  // Negative delay increases available transfer time.
  const availableTime = windowMins - transfer - delay

  // Effective arrival after delay or early running
  const effectiveArrivalMins = arrivalMins + delay
  const effectiveArrival = minutesToTime(effectiveArrivalMins)

  // Risk classification
  const riskLevel = classifyRisk(availableTime)

  const recommendation = getRecommendation(
    riskLevel,
    availableTime
  )

  return {
    ok: true,
    availableTransferTime: availableTime,
    riskLevel,
    recommendation,
    effectiveArrival,
    windowMins,
    crossesMidnight,
  }
}

// ─── Risk Classification ──────────────────────────────────────────────────────

export function classifyRisk(availableTime) {
  if (availableTime >= RISK_THRESHOLDS.LOW) {
    return RISK_LEVELS.LOW
  }

  if (availableTime >= RISK_THRESHOLDS.MODERATE) {
    return RISK_LEVELS.MODERATE
  }

  if (availableTime >= RISK_THRESHOLDS.HIGH) {
    return RISK_LEVELS.HIGH
  }

  return RISK_LEVELS.CRITICAL
}

// ─── Recommendations ──────────────────────────────────────────────────────────

export function getRecommendation(riskLevel, availableTime) {
  switch (riskLevel) {
    case RISK_LEVELS.LOW:
      return `You have a comfortable buffer of ${availableTime} minute${availableTime !== 1 ? 's' : ''}. Proceed as planned.`

    case RISK_LEVELS.MODERATE:
      return `Only ${availableTime} minute${availableTime !== 1 ? 's' : ''} available. Move promptly on arrival and avoid delays at the platform.`

    case RISK_LEVELS.HIGH:
      return `Just ${availableTime} minute${availableTime !== 1 ? 's' : ''} to make your connection. Move immediately on arrival. Consider alerting station staff.`

    case RISK_LEVELS.CRITICAL:
      return availableTime <= 0
        ? `Connection missed by ${Math.abs(availableTime)} minute${Math.abs(availableTime) !== 1 ? 's' : ''}. Please check your alternative train option.`
        : 'Connection is at critical risk. Check your alternative train option immediately.'

    default:
      return 'Unable to determine risk. Please check your journey details.'
  }
}
