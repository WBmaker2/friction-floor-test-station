import { describe, it, expect } from 'vitest'
import { trialAriaLabel } from './accessibilityLabels'

describe('trialAriaLabel', () => {
  it('includes name, distance, stop zone', () => {
    expect(
      trialAriaLabel({ name: '고무 매트', distanceCm: 35, stopZone: 2 }),
    ).toBe('고무 매트, 이동 거리 35cm, 멈춤 구역 2')
  })
})
