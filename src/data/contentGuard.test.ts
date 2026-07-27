import { describe, it, expect } from 'vitest'
import { FRICTION_MISSIONS } from './frictionMissions'
import { VIRTUAL_SCOPE_PHRASE } from './trialResults'
import { FEEDBACK_RULES } from './feedbackRules'

describe('contentGuard', () => {
  it('includes virtual-scope phrase', () => {
    expect(VIRTUAL_SCOPE_PHRASE).toMatch(/이 가상 시험 조건에서/)
  })
  it('has no transport / sound / balance creep titles', () => {
    const titles = FRICTION_MISSIONS.map((m) => m.title).join(' ')
    expect(titles).not.toMatch(/수송|소리|시소|균형/)
  })
  it('keeps distance and stopZone ordering consistent within a mission', () => {
    for (const m of FRICTION_MISSIONS) {
      if (m.fixedResults.length < 2) continue
      // For missions with same surface multiple push/mass, skip global sort check OR group appropriately
      // Simple rule for surface-only missions (1,2,5): higher distance => higher or equal stopZone
      if (m.id === '1' || m.id === '2' || m.id === '5') {
        const byDist = [...m.fixedResults].sort((a, b) => b.distanceCm - a.distanceCm)
        for (let i = 0; i < byDist.length - 1; i++) {
          expect(byDist[i].stopZone).toBeGreaterThanOrEqual(byDist[i + 1].stopZone)
        }
      }
    }
  })
  it('never says roughness always equals more friction', () => {
    const blob = JSON.stringify(FRICTION_MISSIONS) + JSON.stringify(FEEDBACK_RULES)
    expect(blob).not.toMatch(/거칠수록 항상/)
  })
})
