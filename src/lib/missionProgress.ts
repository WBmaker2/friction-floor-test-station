import type { MissionId } from '../data/types'

export function canEnterMission(
  missionId: MissionId,
  completed: Set<MissionId>,
): boolean {
  if (completed.has(missionId)) {
    return true
  }

  if (missionId <= 2) {
    for (let i = 0; i < missionId; i++) {
      if (!completed.has(i as MissionId)) {
        return false
      }
    }
    return true
  }

  return completed.has(2)
}

export function getMissionLockReason(
  missionId: MissionId,
  completed: Set<MissionId>,
): string | null {
  if (canEnterMission(missionId, completed)) return null
  if (missionId <= 2) {
    return `미션 ${missionId - 1}을(를) 먼저 완료하세요.`
  }
  return '미션 2를 먼저 완료하세요.'
}
