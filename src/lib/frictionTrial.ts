import type { FrictionMission, TrialQuery, TrialResult } from '../data/types'

export function getTrialResult(
  mission: FrictionMission,
  query: TrialQuery,
): TrialResult {
  const candidates = mission.fixedResults.filter(
    (trial) => trial.surfaceId === query.surfaceId,
  )
  if (candidates.length === 0) {
    throw new Error('등록되지 않은 표면입니다.')
  }

  if (query.pushStrength !== undefined) {
    const result = candidates.find((t) => t.pushStrength === query.pushStrength)
    if (!result) throw new Error('등록되지 않은 표면입니다.')
    return result
  }
  if (query.massLevel !== undefined) {
    const result = candidates.find((t) => t.massLevel === query.massLevel)
    if (!result) throw new Error('등록되지 않은 표면입니다.')
    return result
  }
  if (candidates.length > 1) {
    throw new Error('등록되지 않은 표면입니다.')
  }
  return candidates[0]
}
