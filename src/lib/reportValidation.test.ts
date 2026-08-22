import { describe, expect, it } from 'vitest'
import { mission2Results } from '../data/trialResults'
import { isMatchingReportPair } from './reportValidation'

describe('isMatchingReportPair', () => {
  it('accepts a surface and distance that belong to the same observation row', () => {
    expect(isMatchingReportPair(mission2Results, 'plastic', '80')).toBe(true)
  })

  it('rejects a distance copied from a different surface', () => {
    expect(isMatchingReportPair(mission2Results, 'plastic', '55')).toBe(false)
  })

  it('rejects an incomplete pair', () => {
    expect(isMatchingReportPair(mission2Results, 'plastic', null)).toBe(false)
    expect(isMatchingReportPair(mission2Results, null, '80')).toBe(false)
  })
})
