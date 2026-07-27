import { describe, it, expect } from 'vitest'
import type { MissionId } from '../data/types'
import { canEnterMission, getMissionLockReason } from './missionProgress'

describe('canEnterMission', () => {
  it('allows only mission 0 when nothing completed', () => {
    expect(canEnterMission(0, new Set())).toBe(true)
    expect(canEnterMission(1, new Set())).toBe(false)
  })

  it('unlocks 1 after 0, 2 after 1', () => {
    expect(canEnterMission(1, new Set<MissionId>([0]))).toBe(true)
    expect(canEnterMission(2, new Set<MissionId>([0, 1]))).toBe(true)
  })

  it('after mission 2, allows 3-5 and review of completed', () => {
    const done = new Set<MissionId>([0, 1, 2])
    expect(canEnterMission(3, done)).toBe(true)
    expect(canEnterMission(5, done)).toBe(true)
    expect(canEnterMission(0, done)).toBe(true)
  })

  it('blocks 3 before mission 2 complete', () => {
    expect(canEnterMission(3, new Set<MissionId>([0, 1]))).toBe(false)
  })
})

describe('getMissionLockReason', () => {
  it('returns null when mission is open', () => {
    expect(getMissionLockReason(0, new Set())).toBeNull()
    expect(getMissionLockReason(1, new Set<MissionId>([0]))).toBeNull()
  })

  it('returns sequential lock message for missions 1-2', () => {
    expect(getMissionLockReason(1, new Set())).toBe('미션 0을(를) 먼저 완료하세요.')
    expect(getMissionLockReason(2, new Set<MissionId>([0]))).toBe(
      '미션 1을(를) 먼저 완료하세요.',
    )
  })

  it('returns mission 2 gate for missions 3-5', () => {
    expect(getMissionLockReason(3, new Set<MissionId>([0, 1]))).toBe(
      '미션 2를 먼저 완료하세요.',
    )
  })
})
