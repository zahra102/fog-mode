
/**
 * Fog Mode — Indian Railways sample journey.
 *
 * IMPORTANT:
 * All train numbers, service names and timings below are
 * illustrative demo data, NOT verified railway schedules.
 * No live railway data is currently connected.
 */

export const SAMPLE_JOURNEY = {
  // Journey information
  journeyDate: '2026-12-20',

  // First train
  firstTrainNumber: 'DEMO-12001',
  firstTrainName: 'Demo Express',
  originStation: 'New Delhi',
  originCode: 'NDLS',
  interchangeStation: 'Kanpur Central',
  interchangeCode: 'CNB',

  // First train arrival
  firstTrainArrival: '14:32',

  // Connecting train
  connectingTrainNumber: 'DEMO-12002',
  connectingTrainName: 'Demo Superfast Express',
  destinationStation: 'Lucknow',
  destinationCode: 'LKO',

  // Connecting train departure
  connectingDeparture: '14:55',

  // Connection details
  platformTransferTime: 8,
  currentDelay: 0,

  // Alternative connection (demo only)
  alternativeTrain: 'Demo Express · 15:28 · Platform 4',
}

export const RISK_THRESHOLDS = {
  LOW: 15,
  MODERATE: 8,
  HIGH: 1,
  // Below 1 minute = CRITICAL
}

export const RISK_LEVELS = {
  LOW: 'LOW',
  MODERATE: 'MODERATE',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
}
