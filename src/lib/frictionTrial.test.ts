import { describe, it, expect } from 'vitest'
import { getTrialResult } from './frictionTrial'
import { FRICTION_MISSIONS } from '../data/frictionMissions'

const m2 = () => FRICTION_MISSIONS.find((m) => m.id === '2')!
const m3 = () => FRICTION_MISSIONS.find((m) => m.id === '3')!
const m4 = () => FRICTION_MISSIONS.find((m) => m.id === '4')!

describe('getTrialResult', () => {
  it('returns fixed result by surfaceId for mission 2', () => {
    const a = getTrialResult(m2(), { surfaceId: 'plastic' })
    const b = getTrialResult(m2(), { surfaceId: 'plastic' })
    expect(a.distanceCm).toBe(80)
    expect(a.stopZone).toBe(5)
    expect(a).toEqual(b)
  })

  it('matches pushStrength for mission 3', () => {
    const weak = getTrialResult(m3(), { surfaceId: 'wood', pushStrength: 'weak' })
    const strong = getTrialResult(m3(), { surfaceId: 'wood', pushStrength: 'strong' })
    expect(strong.distanceCm).toBeGreaterThan(weak.distanceCm)
  })

  it('matches massLevel for mission 4', () => {
    const light = getTrialResult(m4(), { surfaceId: 'plastic', massLevel: 'light' })
    const medium = getTrialResult(m4(), { surfaceId: 'plastic', massLevel: 'medium' })
    expect(light.distanceCm).not.toBe(medium.distanceCm)
  })

  it('throws for unknown surface', () => {
    expect(() => getTrialResult(m2(), { surfaceId: 'ice' })).toThrow(/등록되지 않은/)
  })

  it('throws when mission 3 query omits pushStrength (ambiguous)', () => {
    expect(() => getTrialResult(m3(), { surfaceId: 'wood' })).toThrow(/등록되지 않은/)
  })
})
