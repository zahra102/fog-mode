
/**
 * Fog Mode – Risk Calculator Tests
 * Run with: npm test
 *
 * Uses Node's built-in assert module.
 */

import assert from 'node:assert/strict'

import {
  calculateRisk,
  classifyRisk,
  timeToMinutes,
  minutesToTime,
  calculateWindow,
  isValidTimeString,
} from './riskCalculator.js'

// ─── Terminal Colours ─────────────────────────────────────────────────────────

const GREEN = '\x1b[32m'
const RED = '\x1b[31m'
const YELLOW = '\x1b[33m'
const CYAN = '\x1b[36m'
const RESET = '\x1b[0m'
const BOLD = '\x1b[1m'

let passed = 0
let failed = 0

function run(label, fn) {
  try {
    fn()
    console.log(`${GREEN}  ✔ PASS${RESET}  ${label}`)
    passed++
  } catch (err) {
    console.log(`${RED}  ✘ FAIL${RESET}  ${label}`)
    console.log(`         ${RED}${err.message}${RESET}`)
    failed++
  }
}

// ─── Header ───────────────────────────────────────────────────────────────────

console.log(`\n${BOLD}${CYAN}╔══════════════════════════════════════════════════╗`)
console.log(`║       Fog Mode – Risk Calculator Test Suite      ║`)
console.log(`╚══════════════════════════════════════════════════╝${RESET}\n`)

// ─── Time Validation ──────────────────────────────────────────────────────────

console.log(`${YELLOW}▸ isValidTimeString()${RESET}`)

run('Accepts valid time 14:32', () => {
  assert.equal(isValidTimeString('14:32'), true)
})

run('Accepts midnight 00:00', () => {
  assert.equal(isValidTimeString('00:00'), true)
})

run('Rejects invalid hour 25:00', () => {
  assert.equal(isValidTimeString('25:00'), false)
})

run('Rejects invalid minutes 10:75', () => {
  assert.equal(isValidTimeString('10:75'), false)
})

run('Rejects empty time string', () => {
  assert.equal(isValidTimeString(''), false)
})

// ─── Time Conversion ──────────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ timeToMinutes() and minutesToTime()${RESET}`)

run('Converts 00:00 to 0', () => {
  assert.equal(timeToMinutes('00:00'), 0)
})

run('Converts 14:32 to 872', () => {
  assert.equal(timeToMinutes('14:32'), 872)
})

run('Converts 23:59 to 1439', () => {
  assert.equal(timeToMinutes('23:59'), 1439)
})

run('Returns null for invalid time', () => {
  assert.equal(timeToMinutes('25:00'), null)
})

run('Converts 1500 minutes to 01:00', () => {
  assert.equal(minutesToTime(1500), '01:00')
})

run('Returns --:-- for negative minutes', () => {
  assert.equal(minutesToTime(-5), '--:--')
})

// ─── Connection Window ────────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ calculateWindow()${RESET}`)

run('Same-day window: 14:32 → 14:55 = 23 minutes', () => {
  assert.equal(calculateWindow(872, 895), 23)
})

run('Overnight window: 23:45 → 00:20 = 35 minutes', () => {
  assert.equal(calculateWindow(1425, 20), 35)
})

run('Overnight window: 23:00 → 00:00 = 60 minutes', () => {
  assert.equal(calculateWindow(1380, 0), 60)
})

run('Identical arrival and departure times = 0 minutes', () => {
  assert.equal(calculateWindow(600, 600), 0)
})

// ─── Core Risk Scenarios ──────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ calculateRisk() – Main Scenarios${RESET}`)

run('Standard connection: 15 minutes available → LOW', () => {
  const result = calculateRisk({
    firstTrainArrival: '14:32',
    connectingDeparture: '14:55',
    platformTransferTime: 8,
    currentDelay: 0,
  })

  assert.equal(result.ok, true)
  assert.equal(result.availableTransferTime, 15)
  assert.equal(result.riskLevel, 'LOW')
  assert.equal(result.crossesMidnight, false)
})

run('Early train: -1 minute delay gives 16 minutes available → LOW', () => {
  const result = calculateRisk({
    firstTrainArrival: '14:32',
    connectingDeparture: '14:55',
    platformTransferTime: 8,
    currentDelay: -1,
  })

  assert.equal(result.ok, true)
  assert.equal(result.availableTransferTime, 16)
  assert.equal(result.riskLevel, 'LOW')
  assert.equal(result.effectiveArrival, '14:31')
})

run('Overnight connection: 20 minutes available → LOW', () => {
  const result = calculateRisk({
    firstTrainArrival: '23:45',
    connectingDeparture: '00:20',
    platformTransferTime: 10,
    currentDelay: 5,
  })

  assert.equal(result.ok, true)
  assert.equal(result.availableTransferTime, 20)
  assert.equal(result.riskLevel, 'LOW')
  assert.equal(result.crossesMidnight, true)
})

run('Tight connection: 5 minutes available → HIGH', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:20',
    platformTransferTime: 10,
    currentDelay: 5,
  })

  assert.equal(result.ok, true)
  assert.equal(result.availableTransferTime, 5)
  assert.equal(result.riskLevel, 'HIGH')
})

run('Missed connection: -5 minutes available → CRITICAL', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:20',
    platformTransferTime: 10,
    currentDelay: 15,
  })

  assert.equal(result.ok, true)
  assert.equal(result.availableTransferTime, -5)
  assert.equal(result.riskLevel, 'CRITICAL')
})

// ─── Risk Boundaries ──────────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ Risk Threshold Boundaries${RESET}`)

run('15 minutes → LOW', () => {
  assert.equal(classifyRisk(15), 'LOW')
})

run('14 minutes → MODERATE', () => {
  assert.equal(classifyRisk(14), 'MODERATE')
})

run('8 minutes → MODERATE', () => {
  assert.equal(classifyRisk(8), 'MODERATE')
})

run('7 minutes → HIGH', () => {
  assert.equal(classifyRisk(7), 'HIGH')
})

run('1 minute → HIGH', () => {
  assert.equal(classifyRisk(1), 'HIGH')
})

run('0 minutes → CRITICAL', () => {
  assert.equal(classifyRisk(0), 'CRITICAL')
})

run('-5 minutes → CRITICAL', () => {
  assert.equal(classifyRisk(-5), 'CRITICAL')
})

// ─── Input Validation ─────────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ Input Validation${RESET}`)

run('Rejects invalid arrival time', () => {
  const result = calculateRisk({
    firstTrainArrival: 'bad',
    connectingDeparture: '10:20',
    platformTransferTime: 5,
    currentDelay: 0,
  })

  assert.equal(result.ok, false)
})

run('Rejects invalid departure time', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '99:99',
    platformTransferTime: 5,
    currentDelay: 0,
  })

  assert.equal(result.ok, false)
})

run('Rejects negative transfer time', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:30',
    platformTransferTime: -1,
    currentDelay: 0,
  })

  assert.equal(result.ok, false)
})

run('Accepts negative delay for early-running trains', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:30',
    platformTransferTime: 5,
    currentDelay: -1,
  })

  assert.equal(result.ok, true)
  assert.equal(result.availableTransferTime, 26)
})

run('Rejects empty transfer time', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:30',
    platformTransferTime: '',
    currentDelay: 0,
  })

  assert.equal(result.ok, false)
})

run('Rejects empty delay', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:30',
    platformTransferTime: 5,
    currentDelay: '',
  })

  assert.equal(result.ok, false)
})

// ─── Effective Arrival ────────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ Effective Arrival Time${RESET}`)

run('Effective arrival crosses midnight correctly', () => {
  const result = calculateRisk({
    firstTrainArrival: '23:50',
    connectingDeparture: '00:30',
    platformTransferTime: 5,
    currentDelay: 10,
  })

  assert.equal(result.effectiveArrival, '00:00')
})

// ─── Zero Window ─────────────────────────────────────────────────────────────

console.log(`\n${YELLOW}▸ Zero-Window Connection${RESET}`)

run('Identical arrival and departure times produce zero window', () => {
  const result = calculateRisk({
    firstTrainArrival: '10:00',
    connectingDeparture: '10:00',
    platformTransferTime: 0,
    currentDelay: 0,
  })

  assert.equal(result.ok, true)
  assert.equal(result.windowMins, 0)
  assert.equal(result.availableTransferTime, 0)
  assert.equal(result.riskLevel, 'CRITICAL')
})

// ─── Summary ─────────────────────────────────────────────────────────────────

console.log(`\n${BOLD}${'─'.repeat(52)}${RESET}`)

const total = passed + failed

if (failed === 0) {
  console.log(`${GREEN}${BOLD}  ✔ All ${total} tests passed.${RESET}\n`)
} else {
  console.log(`${RED}${BOLD}  ${passed}/${total} passed, ${failed} failed.${RESET}\n`)
  process.exit(1)
}
