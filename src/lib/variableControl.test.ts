import { describe, it, expect } from 'vitest'
import { evaluateVariableControl } from './variableControl'

describe('evaluateVariableControl', () => {
  it('accepts surface-only change', () => {
    const r = evaluateVariableControl({
      sameObject: true,
      sameMass: true,
      sameStart: true,
      samePush: true,
      flatSlope: true,
      surfaceChanged: true,
    })
    expect(r.ok).toBe(true)
  })

  it('warns when push also changes', () => {
    const r = evaluateVariableControl({
      sameObject: true,
      sameMass: true,
      sameStart: true,
      samePush: false,
      flatSlope: true,
      surfaceChanged: true,
    })
    expect(r.ok).toBe(false)
    expect(r.feedbackKey).toBe('extra-variable-push')
  })
})
