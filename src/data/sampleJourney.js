/**
 * Sample journey data for Fog Mode.
 * Fictional data for demonstration purposes only.
 * No live railway data or real-time train tracking is used.
 */

export const SAMPLE_JOURNEY = {
  firstTrainArrival:    '14:32',
  connectingDeparture:  '14:55',
  platformTransferTime: 8,
  currentDelay:         0,
  alternativeTrain:     '15:28 – Platform 4 (via Northgate)',
}

export const RISK_THRESHOLDS = {
  LOW:      15,   // >= 15 min  → LOW
  MODERATE:  8,   //  8–14 min  → MODERATE
  HIGH:      1,   //  1–7  min  → HIGH
  // < 1 min (including ≤ 0)   → CRITICAL
}

export const RISK_LEVELS = {
  LOW:      'LOW',
  MODERATE: 'MODERATE',
  HIGH:     'HIGH',
  CRITICAL: 'CRITICAL',
}
