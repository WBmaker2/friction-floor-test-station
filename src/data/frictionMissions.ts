import { SURFACE_CARDS } from './surfaceCards'
import {
  mission1Results,
  mission2Results,
  mission3Results,
  mission4Results,
} from './trialResults'
import type { FrictionMission, PushCondition, SurfaceCard, SurfaceKind } from './types'

function pickSurfaces(...kinds: SurfaceKind[]): SurfaceCard[] {
  return SURFACE_CARDS.filter((surface) => kinds.includes(surface.kind))
}

const DEFAULT_PUSH: PushCondition = {
  objectId: 'wood-block',
  massLevel: 'medium',
  pushStrength: 'same',
  startPosition: 0,
  slope: 'flat',
}

export const FRICTION_MISSIONS: FrictionMission[] = [
  {
    id: '0',
    title: '마찰 방향 훈련',
    surfaces: [],
    pushCondition: {
      ...DEFAULT_PUSH,
      pushStrength: 'same',
      slope: 'flat',
    },
    fixedResults: [],
    requiredEvidenceIds: ['motion-direction', 'friction-direction'],
    acceptedExplanations: [
      '물체는 오른쪽 방향으로 움직였고, 마찰은 왼쪽 방향으로 작용했습니다.',
      '마찰은 물체의 움직임을 방해하는 힘입니다.',
      '물체가 멈춘 뒤에는 마찰이 운동을 방해한 결과로 볼 수 있습니다.',
    ],
  },
  {
    id: '1',
    title: '표면 하나씩 비교',
    surfaces: pickSurfaces('plastic', 'wood', 'rubber'),
    pushCondition: DEFAULT_PUSH,
    fixedResults: mission1Results,
    requiredEvidenceIds: ['same-conditions', 'surface-comparison'],
    acceptedExplanations: [
      '물체·밀기 힘·출발점 조건은 같고 표면만 달라서 표면의 영향을 비교할 수 있습니다.',
      '표면만 바꾸었을 때 이동 거리와 멈춤 위치가 달라졌습니다.',
      '이 결과는 마찰이 물체의 운동을 방해하는 데 영향을 주었다는 근거입니다.',
    ],
  },
  {
    id: '2',
    title: '결과 기록판',
    surfaces: pickSurfaces('plastic', 'wood', 'rubber', 'fabric'),
    pushCondition: DEFAULT_PUSH,
    fixedResults: mission2Results,
    requiredEvidenceIds: ['distance-record', 'stop-zone-record'],
    acceptedExplanations: [
      '표면 이름만 보지 않고 이동 거리와 멈춤 구역을 근거로 비교했습니다.',
      '더 멀리 이동한 표면과 더 빨리 멈춘 표면을 결과로 구분할 수 있습니다.',
      '고무와 천은 거리가 비슷할 수 있으므로 수치와 멈춤 위치를 함께 봐야 합니다.',
    ],
  },
  {
    id: '3',
    title: '힘을 같게 하지 않으면?',
    surfaces: pickSurfaces('wood'),
    pushCondition: {
      ...DEFAULT_PUSH,
      pushStrength: 'same',
    },
    fixedResults: mission3Results,
    requiredEvidenceIds: ['controlled-push', 'single-variable'],
    acceptedExplanations: [
      '표면을 비교할 때는 밀기 힘을 같게 해야 무엇이 결과를 바꿨는지 알 수 있습니다.',
      '표면과 밀기 힘을 동시에 바꾸면 원인을 구분하기 어렵습니다.',
      '같은 표면에서 밀기 힘만 바꾸면 힘이 결과에 미치는 영향을 볼 수 있습니다.',
    ],
  },
  {
    id: '4',
    title: '질량을 바꾸면?',
    surfaces: pickSurfaces('plastic'),
    pushCondition: {
      ...DEFAULT_PUSH,
      pushStrength: 'same',
    },
    fixedResults: mission4Results,
    requiredEvidenceIds: ['mass-variable', 'same-surface'],
    acceptedExplanations: [
      '이번 미션에서는 표면이 아니라 물체 질량을 바꿨습니다.',
      '같은 표면·같은 밀기 힘에서 질량만 달라졌을 때 이동 거리가 달라질 수 있습니다.',
      '표면 비교와 질량 비교는 서로 다른 변인을 다루는 실험입니다.',
    ],
  },
  {
    id: '5',
    title: '마찰 연구 보고서',
    surfaces: pickSurfaces('plastic', 'wood', 'rubber', 'fabric'),
    pushCondition: DEFAULT_PUSH,
    fixedResults: mission2Results,
    requiredEvidenceIds: ['report-conditions', 'report-conclusion'],
    acceptedExplanations: [
      '같은 조건에서 표면마다 물체가 이동한 거리를 비교해 설명할 수 있습니다.',
      '조건·관찰·마찰 방향·결론을 순서대로 연결해 마찰의 역할을 설명했습니다.',
      '이 가상 시험 조건에서의 결과로 마찰이 운동을 방해했음을 근거로 말할 수 있습니다.',
    ],
  },
]
