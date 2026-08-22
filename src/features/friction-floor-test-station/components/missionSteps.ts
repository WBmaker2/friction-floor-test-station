import type { Screen } from '../../../data/types'

export type StepDef = {
  id: Screen | 'done'
  label: string
}

/** 미션별 스텝 정의 */
export function stepsForMission(missionId: number | null): StepDef[] {
  if (missionId === null) return []
  switch (missionId) {
    case 0:
      return [
        { id: 'condition', label: '조건' },
        { id: 'direction', label: '방향' },
      ]
    case 1:
    case 4:
      return [
        { id: 'condition', label: '조건' },
        { id: 'predict', label: '예측' },
        { id: 'track', label: '시험' },
        { id: 'record', label: '기록' },
      ]
    case 2:
      return [
        { id: 'condition', label: '조건' },
        { id: 'track', label: '시험' },
        { id: 'record', label: '기록' },
      ]
    case 3:
      return [
        { id: 'condition', label: '조건' },
        { id: 'design-critique', label: '설계' },
        { id: 'track', label: '시험' },
        { id: 'record', label: '기록' },
      ]
    case 5:
      return [{ id: 'report', label: '보고서' }]
    default:
      return []
  }
}
