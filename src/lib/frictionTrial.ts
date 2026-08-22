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
    if (!result) throw new Error('선택한 밀기 힘 결과를 찾지 못했습니다.')
    return result
  }
  if (query.massLevel !== undefined) {
    const result = candidates.find((t) => t.massLevel === query.massLevel)
    if (!result) throw new Error('선택한 질량 결과를 찾지 못했습니다.')
    return result
  }
  if (candidates.length > 1) {
    if (candidates.some((trial) => trial.pushStrength !== undefined)) {
      throw new Error('밀기 힘 단계를 선택해 주세요.')
    }
    if (candidates.some((trial) => trial.massLevel !== undefined)) {
      throw new Error('질량을 선택해 주세요.')
    }
    throw new Error('실험 조건을 선택해 주세요.')
  }
  return candidates[0]
}
