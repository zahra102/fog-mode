/**
 * Fog Mode – Risk Calculator Tests
 * Run with: node src/utils/riskCalculator.test.js
 *
 * Uses Node's built-in assert module — no test framework required.
 * Compatible with Node.js 18+.
 */

import assert from 'node:assert/strict'
import { calculateRisk, classifyRisk, timeToMinutes, calculateWindow } from './riskCalculator.js'

// ─── Colour helpers for terminal output ──────────────────────────────────────
const GREEN  = '\x1b[32m'
const RED    = '\x1b[31m'
const YELLOW = '\x1b[33m'
const CYAN   = '\x1b[36m'
const RESET  = '\x1b[0m'
const BOLD   = '\x1b[1m'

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

// ─── Test Suite ───────────────────────────────────────────────────────────────

console.log(`\n${BOLD}${CYAN}╔══════════════════════════════════════════════════╗`)
console.log(`║   Fog Mode – Risk Calculator Test Suite          ║`)
console.log(`╚══════════════════════════════════════════════════╝${RESET}\n`)

// ── Helper: timeToMinutes ─────────────────────────────────────────────────────
console.log(`${YELLOW}▸ timeToMinutes()${RESET}`)

run('converts "00:00" to 0', () => {
  assert.equal(timeToMinutes('00:00'), 0)
})
run('converts "14:32" to 872', () => {
  assert.equal(timeToMinutes('14:32'), 14 * 60 + 32)
})
run('converts "23:59" to 1439', () => {
  assert.equal(timeToMinutes('23:59'), 23 * 60 + 59)
})
run('returns null for invalid input "25:00"', () => {
  assert.equal(timeToMinutes('25:00'), null)
})
run('returns null for empty string', () => {
  assert.equal(timeToMinutes(''), null)
})
run('returns null for non-string input', () => {
  assert.equal(timeToMinutes(null), null)
})

// ── Helper: calculateWindow ───────────────────────────────────────────────────
console.log(`\n${YELLOW}▸ calculateWindow()${RESET}`)

run('same-day window: 14:32 → 14:55 = 23 min', () => {
  assert.equal(calculateWindow(14 * 60 + 32, 14 * 60 + 55), 23)
})
run('midnight-crossing window: 23:45 → 00:20 = 35 min', () => {
  assert.equal(calculateWindow(23 * 60 + 45, 0 * 60 + 20), 35)
})
run('midnight-crossing window: 23:00 → 00:00 = 60 min', () => {
  assert.equal(calculateWindow(23 * 60, 0), 60)
})

// ── Core: calculateRisk ───────────────────────────────────────────────────────
console.log(`\n${YELLOW}▸ calculateRisk() – Four Required Scenarios${RESET}`)

// ── Test 1 ────────────────────────────────────────────────────────────────────
run('Test 1 – Standard same-day journey: available time = 15 min, risk = LOW', () => {
  const result = calculateRisk({
    firstTrainArrival:    '14:32',
    connectingDeparture:  '14:55',
    platformTransferTime: 8,
    currentDelay:         0,
  })
  assert.equal(result.ok, true,                    'result.ok should be true')
  assert.equal(result.availableTransferTime, 15,   'available time should be 15')
  assert.equal(result.riskLevel, 'LOW',            'risk should be LOW')
  assert.equal(result.crossesMidnight, false,      'should not cross midnight')
})

// ── Test 2 ────────────────────────────────────────────────────────────────────
run('Test 2 – Midnight-crossing journey: available time = 20 min, risk = LOW', () => {
  const result = calculateRisk({
    firstTrainArrival:    '23:45',
    connectingDeparture:  '00:20',
    platformTransferTime: 10,
    currentDelay:         5,
  })
  assert.equal(result.ok, true,                    'result.ok should be true')
  assert.equal(result.availableTransferTime, 20,   'available time should be 20')
  assert.equal(result.riskLevel, 'LOW',            'risk should be LOW')
  assert.equal(result.crossesMidnight, true,       'should cross midnight')
})

// ── Test 3 ────────────────────────────────────────────────────────────────────
run('Test 3 – Tight connection with delay: available time = 5 min, risk = HIGH', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:20',
    platformTransferTime: 10,
    currentDelay:         5,
  })
  assert.equal(result.ok, true,                    'result.ok should be true')
  assert.equal(result.availableTransferTime, 5,    'available time should be 5')
  assert.equal(result.riskLevel, 'HIGH',           'risk should be HIGH')
})

// ── Test 4 ────────────────────────────────────────────────────────────────────
run('Test 4 – Missed connection: available time = -5 min, risk = CRITICAL', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:20',
    platformTransferTime: 10,
    currentDelay:         15,
  })
  assert.equal(result.ok, true,                    'result.ok should be true')
  assert.equal(result.availableTransferTime, -5,   'available time should be -5')
  assert.equal(result.riskLevel, 'CRITICAL',       'risk should be CRITICAL')
})

// ── Edge cases ────────────────────────────────────────────────────────────────
console.log(`\n${YELLOW}▸ calculateRisk() – Edge Cases${RESET}`)

run('Returns error for invalid arrival time', () => {
  const result = calculateRisk({
    firstTrainArrival:    'bad',
    connectingDeparture:  '10:20',
    platformTransferTime: 5,
    currentDelay:         0,
  })
  assert.equal(result.ok, false)
  assert.ok(result.error.length > 0)
})

run('Returns error for invalid departure time', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '99:99',
    platformTransferTime: 5,
    currentDelay:         0,
  })
  assert.equal(result.ok, false)
  assert.ok(result.error.length > 0)
})

run('Returns error for negative transfer time', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:30',
    platformTransferTime: -1,
    currentDelay:         0,
  })
  assert.equal(result.ok, false)
})

run('Exactly 15 min available → LOW (boundary)', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:30',
    platformTransferTime: 10,
    currentDelay:         5,
  })
  assert.equal(result.availableTransferTime, 15)
  assert.equal(result.riskLevel, 'LOW')
})

run('Exactly 8 min available → MODERATE (boundary)', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:30',
    platformTransferTime: 10,
    currentDelay:         12,
  })
  assert.equal(result.availableTransferTime, 8)
  assert.equal(result.riskLevel, 'MODERATE')
})

run('Exactly 1 min available → HIGH (boundary)', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:30',
    platformTransferTime: 10,
    currentDelay:         19,
  })
  assert.equal(result.availableTransferTime, 1)
  assert.equal(result.riskLevel, 'HIGH')
})

run('Exactly 0 min available → CRITICAL (boundary)', () => {
  const result = calculateRisk({
    firstTrainArrival:    '10:00',
    connectingDeparture:  '10:30',
    platformTransferTime: 10,
    currentDelay:         20,
  })
  assert.equal(result.availableTransferTime, 0)
  assert.equal(result.riskLevel, 'CRITICAL')
})

run('Effective arrival crosses midnight correctly', () => {
  const result = calculateRisk({
    firstTrainArrival:    '23:50',
    connectingDeparture:  '00:30',
    platformTransferTime: 5,
    currentDelay:         10,
  })
  // Effective arrival = 23:50 + 10 min = 00:00
  assert.equal(result.effectiveArrival, '00:00')
})

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log(`\n${BOLD}${'─'.repeat(52)}${RESET}`)
const total = passed + failed
if (failed === 0) {
  console.log(`${GREEN}${BOLD}  ✔ All ${total} tests passed.${RESET}\n`)
} else {
  console.log(`${RED}${BOLD}  ${passed}/${total} passed, ${failed} failed.${RESET}\n`)
  process.exit(1)
}
