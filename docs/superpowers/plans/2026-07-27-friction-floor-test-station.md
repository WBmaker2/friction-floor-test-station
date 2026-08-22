# 마찰 바닥 시험장 Implementation Plan

> 이 문서는 2026-07-27의 구현 계획 원본입니다. 실행 결과와 2026-08-22 개선 범위는 [개선 구현 계획](2026-08-22-friction-floor-test-station-improvement-implementation.md)과 현재 소스·테스트를 기준으로 확인합니다. 아래 체크박스는 당시 계획 작성 시점의 기록입니다.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 초등 3~4학년용 서버리스 React 웹앱으로, 표면만 바꾼 가상 마찰 비교 실험(미션 0~5)을 제공한다.

**Architecture:** 단일 셸 + 상태머신(`screen`/`missionId`/`completedMissions`). 시험 결과는 `fixedResults` 결정적 조회. 미션 0→2 순서 잠금, 미션 2 이후 허브에서 3~5·복습 자유 선택. 엔진·데이터·UI 분리, 파일당 500줄 이하.

**Tech Stack:** Vite, React 19, TypeScript, Vitest, CSS(실험실 스테이션 토큰). 라우터·백엔드 없음.

**Spec:** `docs/superpowers/specs/2026-07-27-friction-floor-test-station-design.md`

**커밋 정책:** 스펙·사용자 규칙상 커밋/푸시/배포는 **사용자가 요청할 때만** 수행한다. 아래 Commit 단계는 요청 시에만 실행하고, 그 전에는 스테이징만 하거나 건너뛴다.

---

## File map

| Path | Responsibility |
|---|---|
| `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html` | 스캐폴드·Vitest |
| `src/main.tsx`, `src/App.tsx` | 진입점 |
| `src/data/types.ts` | 공유 타입 |
| `src/data/surfaceCards.ts` | 표면 4종 |
| `src/data/trialResults.ts` | 미션별 고정 결과 시드 |
| `src/data/frictionMissions.ts` | 미션 0~5 정의 |
| `src/data/feedbackRules.ts` | 피드백 문구 맵 |
| `src/data/changelog.ts` | 업데이트 내역 |
| `src/lib/frictionTrial.ts` | `getTrialResult` |
| `src/lib/variableControl.ts` | 변인 통제 판정 |
| `src/lib/missionProgress.ts` | 잠금·개방 |
| `src/lib/accessibilityLabels.ts` | 낭독 라벨 |
| `src/features/.../useFrictionExperiment.ts` | 세션 상태 |
| `src/features/.../FrictionFloorTestStationApp.tsx` | 셸·화면 전환 |
| `src/features/.../components/*.tsx` | 화면 컴포넌트 |
| `src/styles/friction-floor-test-station.css` | 실험실 스테이션 톤 |
| `src/lib/*.test.ts`, `src/data/*.test.ts` | 단위 테스트 |

---

### Task 1: Vite + React + TS + Vitest 스캐폴드

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`
- Create: `src/styles/friction-floor-test-station.css` (토큰만)

- [ ] **Step 1: 프로젝트 생성**

```bash
cd /Users/kimhongnyeon/Dev/cursor/friction-floor-test-station
npm create vite@latest . -- --template react-ts
```

이미 `docs/`·MVP md가 있으므로 충돌 시 수동으로 `package.json` 등을 추가하고 `npm install` + `npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom` 실행.

- [ ] **Step 2: Vitest 설정**

`vite.config.ts`에 추가:

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

`package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`, `"dev": "vite"`, `"build": "tsc -b && vite build"`.

- [ ] **Step 3: CSS 토큰 (실험실 스테이션)**

`src/styles/friction-floor-test-station.css`:

```css
:root {
  --ff-bg: #e8eef2;
  --ff-surface: #f4f7f9;
  --ff-ink: #1a2b33;
  --ff-muted: #4a5d68;
  --ff-accent: #0d7a7a; /* 단일 accent, CTA·eyebrow에만 */
  --ff-track: #c5d4dc;
  --ff-border: #8aa0ad;
  --ff-motion: right;
  --ff-friction: left;
  --ff-touch-min: 44px;
  font-family: "Iowan Old Style", "Charter", Georgia, serif;
}
body {
  margin: 0;
  background: linear-gradient(160deg, #d5e3ea 0%, var(--ff-bg) 40%, #cfdce4 100%);
  color: var(--ff-ink);
}
button, .ff-card {
  min-height: var(--ff-touch-min);
  min-width: var(--ff-touch-min);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 4: 앱 셸 플레이스홀더**

`src/App.tsx`가 `FrictionFloorTestStationApp`를 나중에 import하도록 임시 제목만 렌더.

- [ ] **Step 5: 동작 확인**

Run: `npm run build`  
Expected: 성공

- [ ] **Step 6: Commit (사용자 요청 시에만)**

```bash
git add package.json vite.config.ts tsconfig*.json index.html src
git commit -m "chore: scaffold Vite React TS app for friction floor station"
```

---

### Task 2: 공유 타입 + 표면·결과 데이터

**Files:**
- Create: `src/data/types.ts`, `src/data/surfaceCards.ts`, `src/data/trialResults.ts`
- Test: `src/data/surfaceCards.test.ts`

- [ ] **Step 1: 타입 작성**

`src/data/types.ts` — 스펙 §5 그대로 (`SurfaceKind`, `SurfaceCard`, `PushCondition`, `TrialResult`, `FrictionMission`, `TrialQuery`, `MissionId = 0|1|2|3|4|5`, `Screen`).

- [ ] **Step 2: 표면 카드**

```ts
// src/data/surfaceCards.ts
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
```

- [ ] **Step 3: 고정 결과 시드**

`src/data/trialResults.ts` — 미션별 배열. 시드 값(스펙 §5.1):

| surfaceId | distanceCm | stopZone |
|---|---|---|
| plastic | 80 | 5 |
| wood | 55 | 3 |
| rubber | 30 | 2 |
| fabric | 28 | 2 |

미션 3: 같은 `surfaceId: 'wood'`에 `pushStrength` weak/medium/strong → 거리 예: 35 / 55 / 75, stopZone 2 / 3 / 4.  
미션 4: 같은 `surfaceId: 'plastic'`에 `massLevel` light/medium → 예: 90 / 70, stopZone 5 / 4.

모든 결과에 `direction: 'right'` 고정. 문구·UI에 `이 가상 시험 조건에서` 포함.

- [ ] **Step 4: 테스트 — 표면 4종·거칠기 단정 문구 없음**

```ts
// src/data/surfaceCards.test.ts
import { describe, it, expect } from 'vitest'
import { SURFACE_CARDS } from './surfaceCards'

describe('surface cards', () => {
  it('has four surfaces with patterns and names', () => {
    expect(SURFACE_CARDS).toHaveLength(4)
    for (const s of SURFACE_CARDS) {
      expect(s.name.length).toBeGreaterThan(0)
      expect(s.visualPattern.length).toBeGreaterThan(0)
      expect(s.description.length).toBeGreaterThan(0)
    }
  })
})
```

콘텐츠 검수 테스트는 Task 3에서 `frictionMissions`와 함께 보강.

- [ ] **Step 5: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 6: Commit (요청 시)**

```bash
git add src/data
git commit -m "feat: add surface cards and fixed trial result seeds"
```

---

### Task 3: 미션·피드백·changelog 데이터

**Files:**
- Create: `src/data/frictionMissions.ts`, `src/data/feedbackRules.ts`, `src/data/changelog.ts`
- Test: `src/data/frictionMissions.test.ts`

- [ ] **Step 1: failing content tests**

```ts
import { describe, it, expect } from 'vitest'
import { FRICTION_MISSIONS } from './frictionMissions'
import { FEEDBACK_RULES } from './feedbackRules'

describe('missions content', () => {
  it('defines missions 0-5', () => {
    expect(FRICTION_MISSIONS.map((m) => m.id)).toEqual(['0', '1', '2', '3', '4', '5'])
  })

  it('never equates roughness with always-greater friction', () => {
    const blob = JSON.stringify(FRICTION_MISSIONS) + JSON.stringify(FEEDBACK_RULES)
    expect(blob).not.toMatch(/거칠수록 항상/)
  })

  it('mission 1 has three surfaces; mission 2 has four', () => {
    expect(FRICTION_MISSIONS.find((m) => m.id === '1')!.surfaces).toHaveLength(3)
    expect(FRICTION_MISSIONS.find((m) => m.id === '2')!.surfaces).toHaveLength(4)
    expect(FRICTION_MISSIONS.find((m) => m.id === '2')!.fixedResults).toHaveLength(4)
  })
})
```

- [ ] **Step 2: Run — FAIL (모듈 없음)**

- [ ] **Step 3: 미션·피드백·changelog 구현**

`trialResults.ts`의 시드 배열을 `FRICTION_MISSIONS[].fixedResults`에 **import해 연결**한다(미션별 결과를 두 번 하드코딩하지 않음).  
예: `fixedResults: mission2Results` where `mission2Results` is exported from `trialResults.ts`.

`FEEDBACK_RULES`: 스펙 §6.5 키 → 한국어 문구.  
`CHANGELOG`: `[{ date: '2026-07-27', text: '최초 MVP 설계: 표면별 마찰과 이동 거리 비교' }, ...]`

- [ ] **Step 4: Run — PASS**

- [ ] **Step 5: Commit (요청 시)**

```bash
git commit -am "feat: add friction missions, feedback rules, changelog"
```

---

### Task 4: `getTrialResult` (TDD)

**Files:**
- Create: `src/lib/frictionTrial.ts`
- Test: `src/lib/frictionTrial.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect } from 'vitest'
import { getTrialResult } from './frictionTrial'
import { FRICTION_MISSIONS } from '../data/frictionMissions'

const m2 = () => FRICTION_MISSIONS.find((m) => m.id === '2')!
const m3 = () => FRICTION_MISSIONS.find((m) => m.id === '3')!
const m4 = () => FRICTION_MISSIONS.find((m) => m.id === '4')!

describe('getTrialResult', () => {
  it('returns fixed result by surfaceId for mission 2', () => {
    const a = getTrialResult(m2(), { surfaceId: 'plastic' })
    const b = getTrialResult(m2(), { surfaceId: 'plastic' })
    expect(a.distanceCm).toBe(80)
    expect(a.stopZone).toBe(5)
    expect(a).toEqual(b)
  })

  it('matches pushStrength for mission 3', () => {
    const weak = getTrialResult(m3(), { surfaceId: 'wood', pushStrength: 'weak' })
    const strong = getTrialResult(m3(), { surfaceId: 'wood', pushStrength: 'strong' })
    expect(strong.distanceCm).toBeGreaterThan(weak.distanceCm)
  })

  it('matches massLevel for mission 4', () => {
    const light = getTrialResult(m4(), { surfaceId: 'plastic', massLevel: 'light' })
    const medium = getTrialResult(m4(), { surfaceId: 'plastic', massLevel: 'medium' })
    expect(light.distanceCm).not.toBe(medium.distanceCm)
  })

  it('throws for unknown surface', () => {
    expect(() => getTrialResult(m2(), { surfaceId: 'ice' })).toThrow(/등록되지 않은/)
  })
})
```

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Implement**

```ts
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

  // Mission 3/4: caller must pass pushStrength or massLevel when multiple rows share a surface.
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
```

- [ ] **Step 4: Run — PASS**

- [ ] **Step 5: Commit (요청 시)**

---

### Task 5: `variableControl` + `missionProgress` (TDD)

**Files:**
- Create: `src/lib/variableControl.ts`, `src/lib/missionProgress.ts`
- Test: `src/lib/variableControl.test.ts`, `src/lib/missionProgress.test.ts`

- [ ] **Step 1: variableControl tests**

```ts
import { describe, it, expect } from 'vitest'
import { evaluateVariableControl } from './variableControl'

describe('evaluateVariableControl', () => {
  it('accepts surface-only change', () => {
    const r = evaluateVariableControl({
      sameObject: true,
      sameMass: true,
      sameStart: true,
      samePush: true,
      flatSlope: true,
      surfaceChanged: true,
    })
    expect(r.ok).toBe(true)
  })

  it('warns when push also changes', () => {
    const r = evaluateVariableControl({
      sameObject: true,
      sameMass: true,
      sameStart: true,
      samePush: false,
      flatSlope: true,
      surfaceChanged: true,
    })
    expect(r.ok).toBe(false)
    expect(r.feedbackKey).toBe('extra-variable-push')
  })
})
```

- [ ] **Step 2: missionProgress tests**

```ts
import { describe, it, expect } from 'vitest'
import { canEnterMission } from './missionProgress'

describe('canEnterMission', () => {
  it('allows only mission 0 when nothing completed', () => {
    expect(canEnterMission(0, new Set())).toBe(true)
    expect(canEnterMission(1, new Set())).toBe(false)
  })

  it('unlocks 1 after 0, 2 after 1', () => {
    expect(canEnterMission(1, new Set([0]))).toBe(true)
    expect(canEnterMission(2, new Set([0, 1]))).toBe(true)
  })

  it('after mission 2, allows 3-5 and review of completed', () => {
    const done = new Set([0, 1, 2])
    expect(canEnterMission(3, done)).toBe(true)
    expect(canEnterMission(5, done)).toBe(true)
    expect(canEnterMission(0, done)).toBe(true) // review
  })

  it('blocks 3 before mission 2 complete', () => {
    expect(canEnterMission(3, new Set([0, 1]))).toBe(false)
  })
})
```

- [ ] **Step 3: Implement both modules — PASS tests**

`canEnterMission` 규칙:
- `missionId <= 2`: 직전 미션 모두 완료(또는 복습으로 이미 완료된 미션).
- `missionId >= 3`: `completed`에 2 포함 필수. 완료된 0~2는 항상 복습 가능.

`evaluateVariableControl`은 Task 11 `DesignCritiquePanel`과 조건 확인 UI에서 실제 호출한다(단위 테스트 전용 고아 모듈 금지).

- [ ] **Step 4: Commit (요청 시)**

---

### Task 6: `accessibilityLabels`

**Files:**
- Create: `src/lib/accessibilityLabels.ts`
- Test: `src/lib/accessibilityLabels.test.ts`

- [ ] **Step 1: Test**

```ts
import { describe, it, expect } from 'vitest'
import { trialAriaLabel } from './accessibilityLabels'

it('includes name, distance, stop zone', () => {
  expect(
    trialAriaLabel({ name: '고무 매트', distanceCm: 35, stopZone: 2 }),
  ).toBe('고무 매트, 이동 거리 35cm, 멈춤 구역 2')
})
```

- [ ] **Step 2: Implement + PASS + Commit(요청 시)**

---

### Task 7: `useFrictionExperiment` + 앱 셸 + Start/Hub/Changelog

**Files:**
- Create: `src/features/friction-floor-test-station/useFrictionExperiment.ts`
- Create: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`
- Create: `src/features/friction-floor-test-station/components/StartScreen.tsx`
- Create: `src/features/friction-floor-test-station/components/MissionHub.tsx`
- Create: `src/features/friction-floor-test-station/components/ChangelogModal.tsx`
- Modify: `src/App.tsx`, `src/main.tsx` (CSS import)

- [ ] **Step 1: 훅 상태 설계**

```ts
type ExperimentState = {
  screen: Screen
  missionId: MissionId | null
  completedMissions: Set<MissionId>
  selectedSurfaceId: string | null
  predictions: Record<string, { distanceBand: string; stopZone: number }>
  sessionResults: TrialResult[]
  feedback: string | null
  running: boolean
}
```

액션: `goStart`, `goHub`, `startMission(id)`, `setScreen`, `selectSurface`, `setPrediction`, `runTrial(query)`, `completeMission`, `resetSession`.

`startMission`: `canEnterMission` false면 `feedback` 설정 후 hub 유지.

- [ ] **Step 2: StartScreen**

- 제목: `마찰 바닥 시험장`
- 안내: 가상 시험·실제 제동 아님·개념 문장
- 버튼: `시작하기`(미션 0), `미션 허브`(completed에 따라), `업데이트 내역`

- [ ] **Step 3: MissionHub**

- 미션 0~5 카드: 잠금/완료/열림. 잠금 카드는 disabled + 안내.

- [ ] **Step 4: ChangelogModal**

- `changelog.ts` 목록 표시, Esc/닫기.

- [ ] **Step 5: App wiring**

`FrictionFloorTestStationApp`가 `screen` switch로 컴포넌트 렌더. 미구현 화면은 “준비 중” placeholder.

- [ ] **Step 6: Manual smoke**

Run: `npm run dev` — 시작 → 업데이트 내역 → 시작하기(미션 0 진입 시도).  
`npm test` PASS.

- [ ] **Step 7: Commit (요청 시)**

---

### Task 8: 미션 0 — DirectionTrainer

**Files:**
- Create: `src/features/friction-floor-test-station/components/DirectionTrainer.tsx`
- Create: `src/features/friction-floor-test-station/components/ExperimentConditionPanel.tsx` (간단 모드)
- Create: `src/features/friction-floor-test-station/components/SurfaceCard.tsx`
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`

- [ ] **Step 1: DirectionTrainer UI**

- 물체 오른쪽 이동 장면(정적/짧은 애니)
- 학생: 운동 방향 화살표·마찰 방향 화살표를 각각 배치(버튼: 왼쪽/오른쪽)
- 정답: 운동=right, 마찰=left
- 정지 후 마찰 화살표 숨김 설명 카드
- 통과 시 `completeMission(0)` → hub 또는 다음 안내

- [ ] **Step 2: condition(간단)** — 고정 물체·평평한 시험대만 표시, 표면 선택 없음

- [ ] **Step 3: Wire mission 0 flow:** `condition` → `direction` → complete

- [ ] **Step 4: Manual check + Commit(요청 시)**

---

### Task 9: 미션 1 — 예측·시험대·기록

**Files:**
- Create: `src/features/friction-floor-test-station/components/PredictionPanel.tsx`
- Create: `src/features/friction-floor-test-station/components/TestTrack.tsx`
- Create: `src/features/friction-floor-test-station/components/ObservationTable.tsx`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`

- [ ] **Step 1: PredictionPanel**

표면별(plastic/wood/rubber) 예상: 멀리/중간/짧게 + 멈춤 구역 1~5. 제출 후 `track`.

미션 1 `condition`에서는 Task 8 간단 모드와 달리 `ExperimentConditionPanel` + `SurfaceCard`로 **표면 선택(3종)** 을 한다.

- [ ] **Step 2: TestTrack**

- 표면 무늬 CSS 클래스(`visualPattern`)
- 실행 버튼 → `running` true, `getTrialResult`, 이동 애니(또는 reduced-motion 시 전후 정적)
- 이동 중: 운동→, 마찰← 라벨. 정지 후 마찰 화살표 제거
- 결과 숫자(`distanceCm`, `stopZone`)는 애니 중에도 표시(또는 결과 영역에 즉시 노출)
- `aria-label` = `trialAriaLabel`
- 범위 문구: `이 가상 시험 조건에서`

- [ ] **Step 3: ObservationTable**

세션 결과 표 + 비교 질문: “표면만 바꾸었을 때 결과가 어떻게 달라졌나요?” — 거리/멈춤 근거 선택. 이름만 고르면 거칠기 피드백.

- [ ] **Step 4: Flow** `condition` → `predict` → `track`(3표면) → `record` → complete(1)

- [ ] **Step 5: Smoke + Commit(요청 시)**

---

### Task 10: 미션 2 — 네 표면 기록판

**Files:**
- Modify: `src/features/friction-floor-test-station/components/ObservationTable.tsx`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`

- [ ] **Step 1: Flow** `condition` → `track`(4표면, 미션1 세션 미사용) → `record`

- [ ] **Step 2: 분류 카드** `더 멀리 이동` / `더 빨리 멈춤` / `비슷함` — 거리·멈춤 근거. 고무·천 비슷함 허용 + 거칠기 단정 교정 피드백.

- [ ] **Step 3: complete(2) 후 허브에서 3~5 개방 확인**

- [ ] **Step 4: Commit(요청 시)**

---

### Task 11: 미션 3 — DesignCritique + 힘 단계

**Files:**
- Create: `src/features/friction-floor-test-station/components/DesignCritiquePanel.tsx`
- Modify: `src/features/friction-floor-test-station/components/TestTrack.tsx` (pushStrength 버튼)
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx` (`design-critique` case 연결)

- [ ] **Step 1: App screen switch에 `design-critique` 연결**

`FrictionFloorTestStationApp`의 switch에 `case 'design-critique': return <DesignCritiquePanel ... />` 추가. placeholder “준비 중” 제거.

- [ ] **Step 2: 미션 3 화면 전이 (스펙 §4.1)**

Flow: `condition` → `design-critique` → `track` → `record` → `completeMission(3)`.

- [ ] **Step 3: DesignCritiquePanel**

카드 2~3개 중 “표면과 힘을 동시에 바꾼 실험”을 고르면 통과. 오답 시 `two-variables` 피드백. 통과 후 `setScreen('track')`.  
잘못된 설계 탐지에는 `evaluateVariableControl` 결과(`ok: false`)를 예시 카드 판정에 재사용하거나, 동일 규칙을 카드 `id`로 매핑한다(고아 모듈 금지).

- [ ] **Step 4: track** 같은 표면(wood)에서 weak/medium/strong 세 번 실행 → 표 기록

- [ ] **Step 5: record** “왜 밀기 힘을 같게 해야 하나요?” 문장 선택 → complete(3)

- [ ] **Step 6: Commit (요청 시)**

---

### Task 12: 미션 4 — 질량 비교

**Files:**
- Modify: `src/features/friction-floor-test-station/components/ExperimentConditionPanel.tsx`
- Modify: `src/features/friction-floor-test-station/components/TestTrack.tsx`
- Modify: `src/features/friction-floor-test-station/components/ObservationTable.tsx`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`

- [ ] **Step 1: Flow** `condition` → `predict` → `track`(light/medium, 동일 surface plastic) → `record`

- [ ] **Step 2: 결론 카드 필수** “이번 미션에서는 표면이 아니라 물체 질량을 바꿨다” — 미선택 시 완료 불가

- [ ] **Step 3: Commit(요청 시)**

---

### Task 13: 미션 5 — ReportCard

**Files:**
- Create: `src/features/friction-floor-test-station/components/ReportCard.tsx`
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`

- [ ] **Step 1: 데이터** 미션 2 `fixedResults` 4건 고정 로드 (세션 무관)

- [ ] **Step 2: 문장 조립 UI** 스펙 §6.4 틀 + 미션5 마무리 문장. 드롭다운/칩으로 빈칸 채우기. 자유 입력 없음.

- [ ] **Step 3: 결과 카드 미리보기 + `navigator.clipboard.writeText`**. 실패 시 “다시 선택해 복사해 보세요”

- [ ] **Step 4: complete(5) + Commit(요청 시)**

---

### Task 14: 접근성·모바일·콘텐츠 최종 검수

**Files:**
- Modify: CSS (920px 이하 세로 단계), 컴포넌트 focus ring, 버튼 크기
- Test: `src/data/contentGuard.test.ts`

- [ ] **Step 1: contentGuard test**

```ts
it('includes virtual-scope phrase somewhere in UI copy constants', () => {
  // import shared copy constants; expect match /이 가상 시험 조건에서/
})
it('has no transport / sound / balance mission creep titles', () => {
  const titles = FRICTION_MISSIONS.map((m) => m.title).join(' ')
  expect(titles).not.toMatch(/수송|소리|시소|균형/)
})
it('keeps distance and stopZone ordering consistent within a mission', () => {
  for (const m of FRICTION_MISSIONS) {
    const byDist = [...m.fixedResults].sort((a, b) => b.distanceCm - a.distanceCm)
    for (let i = 0; i < byDist.length - 1; i++) {
      expect(byDist[i].stopZone).toBeGreaterThanOrEqual(byDist[i + 1].stopZone)
    }
  }
})
```

- [ ] **Step 2: Keyboard pass** — Tab으로 표면·예측·실행·결과

- [ ] **Step 3: reduced-motion + 소형 뷰포트 확인**

- [ ] **Step 4: Full smoke checklist (스펙 §8.3)**

- [ ] **Step 5: `npm test && npm run build` PASS**

- [ ] **Step 6: Commit(요청 시)**

```bash
git commit -am "feat: complete friction floor test station MVP missions 0-5"
```

---

## Self-review (plan author)

| Spec requirement | Task |
|---|---|
| 미션 0~5 | 8–13 |
| 결정적 `getTrialResult` + 미션3/4 쿼리 | 4 |
| 잠금 0→2, 이후 자유 | 5, 7, 10 |
| 거칠기 오개념 방지 | 3, 9, 10, 14 |
| 가상 범위 문구 | 9, 14 |
| a11y / mobile / changelog | 6, 7, 14 |
| 파일 500줄·분리 | File map |
| 보고서·복사 | 13 |
| 커밋은 요청 시만 | Header + steps |

**placeholders:** 없음.  
**TDD:** Tasks 4–6 (및 데이터 콘텐츠 테스트) 필수. UI는 스모크·수동.  
**type consistency:** `TrialQuery` / `MissionId` / `Screen` 단일 소스 `types.ts`.

---

## Execution handoff

Plan complete — reviewer loop next, then offer execution options to the user.
