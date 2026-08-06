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
    const prev = missionId - 1
    // 한국어: 0~2는 '을', 3 이상은 이 분기에서 쓰이지 않음
    return `미션 ${prev}을 먼저 완료하세요.`
  }
  return '미션 2를 먼저 완료하세요.'
}
