import { describe, it, expect } from 'vitest'
import { SURFACE_CARDS } from './surfaceCards'

describe('surface cards', () => {
  it('has four surfaces with patterns and names', () => {
    expect(SURFACE_CARDS).toHaveLength(4)
    for (const s of SURFACE_CARDS) {
      expect(s.name.length).toBeGreaterThan(0)
      expect(s.visualPattern.length).toBeGreaterThan(0)
      expect(s.description.length).toBeGreaterThan(0)
    }
  })
})
