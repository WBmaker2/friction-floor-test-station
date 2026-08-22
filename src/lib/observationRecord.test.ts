import { describe, expect, it } from 'vitest'
import { getObservationRecordState } from './observationRecord'

const rows = [
  { key: 'plastic-0', distanceCm: 80, stopZone: 5 },
  { key: 'rubber-1', distanceCm: 30, stopZone: 2 },
]

describe('getObservationRecordState', () => {
  it('requires every observed row to have both values', () => {
    expect(
      getObservationRecordState(rows, {
        'plastic-0': { distanceCm: '80', stopZone: '5' },
      }),
    ).toBe('incomplete')
  })

  it('detects a recorded value that does not match the observed result', () => {
    expect(
      getObservationRecordState(rows, {
        'plastic-0': { distanceCm: '80', stopZone: '5' },
        'rubber-1': { distanceCm: '35', stopZone: '2' },
      }),
    ).toBe('mismatch')
  })

  it('accepts a complete record when every value matches', () => {
    expect(
      getObservationRecordState(rows, {
        'plastic-0': { distanceCm: '80', stopZone: '5' },
        'rubber-1': { distanceCm: '30', stopZone: '2' },
      }),
    ).toBe('correct')
  })
})
