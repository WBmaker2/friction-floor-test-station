import type { TrialResult } from '../data/types'

export type PredictionSnapshot = {
  distanceBand: string
  stopZone: number
}

export type PredictionFeedback = {
  matched: boolean
  predictedBand: string
  actualBand: 'far' | 'mid' | 'short'
  predictedLabel: string
  actualLabel: string
  message: string
}

const BAND_LABELS = {
  far: '멀리',
  mid: '중간',
  short: '짧게',
} as const

export function distanceBandForResult(
  result: Pick<TrialResult, 'stopZone'>,
): 'far' | 'mid' | 'short' {
  if (result.stopZone >= 4) return 'far'
  if (result.stopZone === 3) return 'mid'
  return 'short'
}

export function getPredictionFeedback(
  prediction: PredictionSnapshot | undefined,
  result: Pick<TrialResult, 'stopZone'>,
): PredictionFeedback | null {
  if (!prediction) return null

  const actualBand = distanceBandForResult(result)
  const predictedLabel =
    BAND_LABELS[prediction.distanceBand as keyof typeof BAND_LABELS] ??
    '알 수 없음'
  const actualLabel = BAND_LABELS[actualBand]
  const matched = prediction.distanceBand === actualBand

  return {
    matched,
    predictedBand: prediction.distanceBand,
    actualBand,
    predictedLabel,
    actualLabel,
    message: matched
      ? `예측과 실제 결과가 맞았어요. ${actualLabel} 이동으로 확인했습니다.`
      : `예측은 ${predictedLabel}였고, 실제 결과는 ${actualLabel} 이동이었어요. 멈춤 구역을 근거로 다시 비교해 보세요.`,
  }
}
