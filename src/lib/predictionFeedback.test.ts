import { describe, expect, it } from 'vitest'
import type { TrialResult } from '../data/types'
import {
  getPredictionFeedback,
  type PredictionSnapshot,
} from './predictionFeedback'

const result = (stopZone: TrialResult['stopZone']): TrialResult => ({
  surfaceId: 'plastic',
  distanceCm: stopZone === 5 ? 80 : 30,
  stopZone,
  direction: 'right',
  reasonTags: [],
})

describe('getPredictionFeedback', () => {
  it('reports a matching prediction when the predicted distance band matches the result zone', () => {
    const prediction: PredictionSnapshot = { distanceBand: 'far', stopZone: 5 }

    expect(getPredictionFeedback(prediction, result(5))).toMatchObject({
      matched: true,
      predictedLabel: '멀리',
      actualLabel: '멀리',
    })
  })

  it('reports a difference when the predicted band and result zone disagree', () => {
    const prediction: PredictionSnapshot = { distanceBand: 'short', stopZone: 2 }

    expect(getPredictionFeedback(prediction, result(5))).toMatchObject({
      matched: false,
      predictedLabel: '짧게',
      actualLabel: '멀리',
    })
  })

  it('returns no feedback when there is no saved prediction for the result', () => {
    expect(getPredictionFeedback(undefined, result(3))).toBeNull()
  })
})
