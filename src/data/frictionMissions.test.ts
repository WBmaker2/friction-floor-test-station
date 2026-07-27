import { describe, it, expect } from 'vitest'
import { FRICTION_MISSIONS } from './frictionMissions'
import { FEEDBACK_RULES } from './feedbackRules'

describe('missions content', () => {
  it('defines missions 0-5', () => {
    expect(FRICTION_MISSIONS.map((m) => m.id)).toEqual(['0', '1', '2', '3', '4', '5'])
  })

  it('never equates roughness with always-greater friction', () => {
    const blob = JSON.stringify(FRICTION_MISSIONS) + JSON.stringify(FEEDBACK_RULES)
    expect(blob).not.toMatch(/거칠수록 항상/)
  })

  it('mission 1 has three surfaces; mission 2 has four', () => {
    expect(FRICTION_MISSIONS.find((m) => m.id === '1')!.surfaces).toHaveLength(3)
    expect(FRICTION_MISSIONS.find((m) => m.id === '2')!.surfaces).toHaveLength(4)
    expect(FRICTION_MISSIONS.find((m) => m.id === '2')!.fixedResults).toHaveLength(4)
  })
})
