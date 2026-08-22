import type { SurfaceCard as SurfaceCardData, TrialResult } from '../../../data/types'

export type ComparisonChoice = {
  id: string
  label: string
  kind: 'evidence' | 'roughness' | 'name-only' | 'wrong'
}

export const MISSION1_CHOICES: ComparisonChoice[] = [
  {
    id: 'distance-stop',
    label:
      '이동 거리와 멈춤 구역을 보면, 플라스틱은 더 멀리·고무는 더 짧게 멈췄어요.',
    kind: 'evidence',
  },
  {
    id: 'roughness',
    label: '거친 느낌이 나는 표면이라서 무조건 짧게 멈췄을 거예요.',
    kind: 'roughness',
  },
  {
    id: 'name-only',
    label: '표면 이름만 보면 결과를 알 수 있어요.',
    kind: 'name-only',
  },
]

export const MISSION2_CATEGORIES = [
  { id: 'farther', label: '더 멀리 이동' },
  { id: 'middle', label: '중간 정도 이동' },
  { id: 'sooner', label: '더 빨리 멈춤' },
] as const

export type CategoryId = (typeof MISSION2_CATEGORIES)[number]['id']

export const MISSION2_EVIDENCE: ComparisonChoice[] = [
  {
    id: 'distance-stop',
    label: '이동 거리(cm)와 멈춤 구역 숫자를 근거로 분류했어요.',
    kind: 'evidence',
  },
  {
    id: 'roughness',
    label: '거친 느낌이 나는 천이라서 무조건 가장 짧게 멈췄을 거예요.',
    kind: 'roughness',
  },
  {
    id: 'name-only',
    label: '표면 이름만 보면 누가 더 멀리 갔는지 알 수 있어요.',
    kind: 'name-only',
  },
]

export const MISSION3_CHOICES: ComparisonChoice[] = [
  {
    id: 'control-reason',
    label:
      '표면을 비교할 때 밀기 힘까지 바뀌면, 무엇이 결과를 바꿨는지 알기 어려워요.',
    kind: 'evidence',
  },
  {
    id: 'stronger-better',
    label: '세게 밀수록 항상 좋은 실험이에요.',
    kind: 'wrong',
  },
  {
    id: 'force-irrelevant',
    label: '밀기 힘은 결과에 영향이 없어서 마음대로 바꿔도 됩니다.',
    kind: 'wrong',
  },
]

export const MISSION4_CHOICES: ComparisonChoice[] = [
  {
    id: 'mass-conclusion',
    label: '이번 미션에서는 표면이 아니라 물체 질량을 바꿨다',
    kind: 'evidence',
  },
  {
    id: 'surface-again',
    label: '이번에도 표면만 바꿔서 마찰을 비교했다',
    kind: 'wrong',
  },
  {
    id: 'push-changed',
    label: '밀기 힘을 바꿔서 결과를 비교했다',
    kind: 'wrong',
  },
]

export const PUSH_LABELS: Record<string, string> = {
  weak: '약하게',
  medium: '보통',
  strong: '세게',
}

export const MASS_LABELS: Record<string, string> = {
  light: '가벼움',
  medium: '보통 질량',
}

export const REQUIRED_SURFACES = ['plastic', 'wood', 'rubber', 'fabric'] as const

export function nameFor(
  surfaces: SurfaceCardData[],
  surfaceId: string,
): string {
  return surfaces.find((s) => s.id === surfaceId)?.name ?? surfaceId
}

export function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  const sortedA = [...a].sort()
  const sortedB = [...b].sort()
  return sortedA.every((id, i) => id === sortedB[i])
}

export function emptyAssignments(): Record<CategoryId, string[]> {
  return { farther: [], middle: [], sooner: [] }
}

export function rowLabel(
  surfaces: SurfaceCardData[],
  row: TrialResult,
): string {
  const base = nameFor(surfaces, row.surfaceId)
  if (row.pushStrength) {
    return `${base} · ${PUSH_LABELS[row.pushStrength] ?? row.pushStrength}`
  }
  if (row.massLevel) {
    return `${base} · ${MASS_LABELS[row.massLevel] ?? row.massLevel}`
  }
  return base
}

export function observationKey(row: TrialResult, index: number): string {
  return `${row.surfaceId}-${row.pushStrength ?? ''}-${row.massLevel ?? ''}-${index}`
}
