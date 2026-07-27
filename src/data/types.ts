export type SurfaceKind = 'plastic' | 'wood' | 'rubber' | 'fabric'

export type SurfaceCard = {
  id: string
  name: string
  kind: SurfaceKind
  description: string
  visualPattern: string
  virtualFrictionLevel: 'low' | 'medium' | 'high'
}

export type PushCondition = {
  objectId: string
  massLevel: 'light' | 'medium'
  pushStrength: 'same' | 'weak' | 'medium' | 'strong'
  startPosition: number
  slope: 'flat'
}

export type TrialResult = {
  surfaceId: string
  /** 미션 3에서만 구분. 그 외 미션은 생략하거나 'same' */
  pushStrength?: PushCondition['pushStrength']
  /** 미션 4에서만 구분. 그 외 미션은 생략하거나 기본 massLevel */
  massLevel?: PushCondition['massLevel']
  distanceCm: number
  stopZone: 1 | 2 | 3 | 4 | 5
  direction: 'right'
  reasonTags: string[]
}

export type FrictionMission = {
  /** 미션 번호와 동일: '0' | '1' | '2' | '3' | '4' | '5' */
  id: '0' | '1' | '2' | '3' | '4' | '5'
  title: string
  surfaces: SurfaceCard[]
  pushCondition: PushCondition
  fixedResults: TrialResult[]
  requiredEvidenceIds: string[]
  acceptedExplanations: string[]
}

export type MissionId = 0 | 1 | 2 | 3 | 4 | 5

export type TrialQuery = {
  surfaceId: string
  pushStrength?: PushCondition['pushStrength']
  massLevel?: PushCondition['massLevel']
}

export type Screen =
  | 'start'
  | 'hub'
  | 'condition'
  | 'predict'
  | 'track'
  | 'record'
  | 'report'
  | 'direction'
  | 'design-critique'
