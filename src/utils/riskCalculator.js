import { RISK_THRESHOLDS, RISK_LEVELS } from '../data/sampleJourney.js'

// ─── Constants ────────────────────────────────────────────────────────────────
const MINUTES_IN_DAY = 24 * 60   // 1440

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Validates that a time string is in "HH:MM" format with real hour/minute values.
 * @param {string} timeStr
 * @returns {boolean}
 */
export function isValidTimeString(timeStr) {
  if (typeof timeStr !== 'string') return false
  const match = timeStr.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return false
  const h = parseInt(match[1], 10)
  const m = parseInt(match[2], 10)
  return h >= 0 && h <= 23 && m >= 0 && m <= 59
}

/**
 * Converts a "HH:MM" time string to total minutes since midnight.
 * Returns null for invalid input.
 * @param {string} timeStr  e.g. "14:32"
 * @returns {number|null}
 */
export function timeToMinutes(timeStr) {
  if (!isValidTimeString(timeStr)) return null
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Converts total minutes since midnight to a "HH:MM" string.
 * Handles values that overflow past midnight (e.g. 1500 → "01:00").
 * Returns '--:--' for negative values (connection already missed).
 * @param {number} totalMinutes
 * @returns {string}
 */
export function minutesToTime(totalMinutes) {
  if (typeof totalMinutes !== 'number' || isNaN(totalMinutes)) return '--:--'
  if (totalMinutes < 0) return '--:--'
  // Wrap around midnight if needed
  const wrapped = ((totalMinutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY
  const h = Math.floor(wrapped / 60)
  const m = wrapped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Calculates the window between two times in minutes, correctly handling
 * journeys that cross midnight.
 *
 * Rule: if the connecting departure is earlier in the day than the first
 * train arrival (e.g. arrival 23:45, departure 00:20), the departure is
 * treated as being on the following day, so 24 × 60 minutes are added.
 *
 * @param {number} arrivalMins    - minutes since midnight for first train arrival
 * @param {number} departureMins  - minutes since midnight for connecting departure
 * @returns {number} window in minutes (always positive)
 */
export function calculateWindow(arrivalMins, departureMins) {
  let window = departureMins - arrivalMins
  // If the result is negative the departure is on the next calendar day
  if (window < 0) {
    window += MINUTES_IN_DAY
  }
  return window
}

// ─── Core calculation ─────────────────────────────────────────────────────────

/**
 * Core risk calculation.
 *
 * Formula:
 *   window               = connectingDeparture − firstTrainArrival
 *                          (+ 1440 if departure is on the next day)
 *   availableTransferTime = window − platformTransferTime − currentDelay
 *
 * @param {object} journey
 * @param {string} journey.firstTrainArrival     "HH:MM"
 * @param {string} journey.connectingDeparture   "HH:MM"
 * @param {number} journey.platformTransferTime  minutes (≥ 0)
 * @param {number} journey.currentDelay          minutes (≥ 0)
 *
 * @returns {{ ok: true,  availableTransferTime, riskLevel,
 *             recommendation, effectiveArrival, windowMins,
 *             crossesMidnight }
 *          | { ok: false, error: string }}
 */
export function calculateRisk({
  firstTrainArrival,
  connectingDeparture,
  platformTransferTime,
  currentDelay,
}) {
  // ── Input validation ──────────────────────────────────────────────────────
  if (!isValidTimeString(firstTrainArrival)) {
    return { ok: false, error: 'Invalid first train arrival time.' }
  }
  if (!isValidTimeString(connectingDeparture)) {
    return { ok: false, error: 'Invalid connecting train departure time.' }
  }

  const transfer = Number(platformTransferTime)
  const delay    = Number(currentDelay)

  if (isNaN(transfer) || transfer < 0) {
    return { ok: false, error: 'Platform transfer time must be a non-negative number.' }
  }
  if (isNaN(delay) || delay < 0) {
    return { ok: false, error: 'Current delay must be a non-negative number.' }
  }

  // ── Time arithmetic ───────────────────────────────────────────────────────
  const arrivalMins   = timeToMinutes(firstTrainArrival)
  const departureMins = timeToMinutes(connectingDeparture)

  const windowMins        = calculateWindow(arrivalMins, departureMins)
  const crossesMidnight   = departureMins < arrivalMins
  const availableTime     = windowMins - transfer - delay

  // Effective arrival = scheduled arrival + delay (may cross midnight)
  const effectiveArrivalMins = arrivalMins + delay
  const effectiveArrival     = minutesToTime(effectiveArrivalMins)

  // ── Classification & recommendation ──────────────────────────────────────
  const riskLevel      = classifyRisk(availableTime)
  const recommendation = getRecommendation(riskLevel, availableTime)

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

// ─── Classification ───────────────────────────────────────────────────────────

/**
 * Maps available transfer time (minutes) to a risk level.
 * @param {number} availableTime
 * @returns {string}
 */
export function classifyRisk(availableTime) {
  if (availableTime >= RISK_THRESHOLDS.LOW)      return RISK_LEVELS.LOW
  if (availableTime >= RISK_THRESHOLDS.MODERATE) return RISK_LEVELS.MODERATE
  if (availableTime >= RISK_THRESHOLDS.HIGH)     return RISK_LEVELS.HIGH
  return RISK_LEVELS.CRITICAL
}

// ─── Recommendations ──────────────────────────────────────────────────────────

/**
 * Returns a plain-language recommendation based on risk level.
 * @param {string} riskLevel
 * @param {number} availableTime
 * @returns {string}
 */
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
