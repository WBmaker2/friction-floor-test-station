import type { SurfaceCard } from './types'

export const SURFACE_CARDS: SurfaceCard[] = [
  {
    id: 'plastic',
    name: '매끄러운 플라스틱',
    kind: 'plastic',
    description: '손으로 만졌을 때 매끈함',
    visualPattern: 'smooth-sheen',
    virtualFrictionLevel: 'low',
  },
  {
    id: 'wood',
    name: '나무판',
    kind: 'wood',
    description: '결이 보이는 단단한 면',
    visualPattern: 'wood-grain',
    virtualFrictionLevel: 'medium',
  },
  {
    id: 'rubber',
    name: '고무 매트',
    kind: 'rubber',
    description: '탄성이 있는 면',
    visualPattern: 'rubber-dots',
    virtualFrictionLevel: 'high',
  },
  {
    id: 'fabric',
    name: '거친 천',
    kind: 'fabric',
    description: '섬유 결이 느껴지는 면',
    visualPattern: 'fabric-weave',
    virtualFrictionLevel: 'high',
  },
]
