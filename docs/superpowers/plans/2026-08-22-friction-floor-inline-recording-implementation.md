# 실험 직후 관찰 기록 연결 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 실험 결과를 확인한 같은 화면에서 관찰값을 기록하고, 기록이 끝난 뒤 다음 시험과 분석판으로 이동할 수 있게 한다.

**Architecture:** `useFrictionExperiment`가 관찰 초안과 기록 확인 키를 세션 상태로 소유한다. `TestTrack`은 새 `InlineObservationRecord`를 통해 마지막 시험을 즉시 기록하게 하고, `ObservationTable`은 동일한 초안 상태를 재사용해 비교 활동을 이어간다.

**Tech Stack:** Vite, React, TypeScript, Vitest, Testing Library, CSS Modules 없음(기존 기능별 CSS 규칙 사용).

**Spec:** `docs/superpowers/specs/2026-08-22-friction-floor-inline-recording-design.md`

## Global Constraints

- 백엔드·로그인·개인정보·서버 저장을 추가하지 않는다.
- 결과값을 자동으로 입력하지 않는다. 학습자가 거리와 멈춤 구역을 직접 입력한다.
- 기록 확인 전 다음 시험을 잠근다.
- 기존 미션·결과 데이터·기록판 비교 질문 계약을 유지한다.
- 학생 화면 문구는 한국어로 작성하고 핵심 버튼은 `gi-pulse`와 최소 44px 터치 영역을 유지한다.
- 모든 소스 파일은 500줄 미만으로 유지한다.

---

### Task 1: 관찰 기록을 세션 상태로 승격

**Files:**
- Modify: `src/lib/observationRecord.ts`
- Modify: `src/lib/observationRecord.test.ts`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.ts`
- Modify: `src/features/friction-floor-test-station/useFrictionExperiment.test.ts`

**Interfaces:**
- `observationRecord.ts` produces `isObservationDraftComplete(draft?: ObservationDraft): boolean`.
- `useFrictionExperiment` produces `observationDrafts`, `confirmedObservationKeys`, `setObservationDraft(key, field, value)`, and `confirmObservation(key)`.

- [x] **Step 1: Write the failing pure-function test**

Add to `src/lib/observationRecord.test.ts`:

```ts
it('treats two non-empty fields as a record ready to confirm', () => {
  expect(isObservationDraftComplete({ distanceCm: '30', stopZone: '2' })).toBe(true)
  expect(isObservationDraftComplete({ distanceCm: '', stopZone: '2' })).toBe(false)
})
```

Import `isObservationDraftComplete` from `./observationRecord`.

- [x] **Step 2: Run the focused test and verify it fails**

Run: `npm test -- --run src/lib/observationRecord.test.ts`
Expected: FAIL because `isObservationDraftComplete` is not exported.

- [x] **Step 3: Implement the draft completeness helper**

In `src/lib/observationRecord.ts`, add:

```ts
export function isObservationDraftComplete(
  draft?: ObservationDraft,
): boolean {
  return Boolean(draft?.distanceCm.trim() && draft.stopZone.trim())
}
```

- [x] **Step 4: Add hook behavior tests**

Add a test that calls `setObservationDraft('plastic-0', 'distanceCm', '80')`, `setObservationDraft('plastic-0', 'stopZone', '5')`, then `confirmObservation('plastic-0')` and asserts both fields and the key are present. Change one field afterward and assert the key is removed from `confirmedObservationKeys`.

- [x] **Step 5: Implement shared draft state and actions**

Extend `ExperimentState` and `sessionDefaults` with:

```ts
observationDrafts: Record<string, ObservationDraft>
confirmedObservationKeys: string[]
```

Implement immutable updates in `setObservationDraft` and `confirmObservation`. `confirmObservation` must ignore incomplete drafts by checking `isObservationDraftComplete`. Include the fields in every session reset path.

- [x] **Step 6: Run focused tests**

Run: `npm test -- --run src/lib/observationRecord.test.ts src/features/friction-floor-test-station/useFrictionExperiment.test.ts`
Expected: all focused tests pass.

### Task 2: Inline record component and TestTrack lock

**Files:**
- Create: `src/features/friction-floor-test-station/components/InlineObservationRecord.tsx`
- Create: `src/features/friction-floor-test-station/components/TestStage.tsx`
- Modify: `src/features/friction-floor-test-station/components/TestTrack.tsx`
- Modify: `src/features/friction-floor-test-station/components/TestTrack.test.tsx`

**Interfaces:**
- `InlineObservationRecord` consumes a condition label, progress, draft, confirmed state, `onChange`, and `onConfirm`.
- `TestTrack` consumes shared drafts/actions and only enables the next test after the latest result is confirmed.

- [x] **Step 1: Write failing component tests**

Add tests that render `TestTrack` with one result and assert:

```ts
expect(screen.getByRole('heading', { name: '이번 결과 기록' })).toBeInTheDocument()
expect(screen.getByLabelText('고무 매트 이동 거리 기록')).toBeInTheDocument()
expect(screen.getByRole('button', { name: '기록 저장' })).toBeDisabled()
```

Then render a complete draft with `confirmedObservationKeys` empty, fire `change` on both controls, click `기록 저장`, and assert `onConfirmObservation` receives the current observation key.

- [x] **Step 2: Implement `InlineObservationRecord`**

Render a labelled section with current condition, distance number input, stop-zone select, progress text, and a `gi-pulse` primary `기록 저장` button. Disable the button until both fields are non-empty; after confirmation show `기록 완료` and the accessible completion message.

- [x] **Step 3: Add the panel to TestTrack**

Place the panel beside the test stage in a new `.ff-track-workspace` wrapper. Use the latest result and `observationKey(latestResult, sessionResults.length - 1)` as the active record.

- [x] **Step 4: Lock forward trial controls**

Compute `latestObservationConfirmed` and use it to disable surface selection, push buttons, mass buttons, `실행`, and `기록판으로` until the current result is confirmed. Keep the final trial animation lock in place.

- [x] **Step 5: Run focused component tests**

Run: `npm test -- --run src/features/friction-floor-test-station/components/TestTrack.test.tsx`
Expected: all TestTrack tests pass.

### Task 3: Share drafts with ObservationTable and app shell

**Files:**
- Modify: `src/features/friction-floor-test-station/FrictionFloorTestStationApp.tsx`
- Modify: `src/features/friction-floor-test-station/components/ObservationTable.tsx`
- Modify: `src/features/friction-floor-test-station/components/ObservationTable.test.tsx`

**Interfaces:**
- `FrictionFloorTestStationApp` passes one shared draft map and one draft update callback to both record surfaces.
- `ObservationTable` no longer owns a separate `observationDrafts` React state.

- [x] **Step 1: Add a persistence regression test**

Render `ObservationTable` with a prefilled draft map and assert its number input and select show those values. Change one field and assert the parent callback receives the same observation key and field name.

- [x] **Step 2: Lift ObservationTable draft state**

Replace the local `useState<Record<string, ObservationDraft>>` with props:

```ts
observationDrafts: Record<string, ObservationDraft>
onSetObservation: (key: string, field: keyof ObservationDraft, value: string) => void
```

Keep existing final validation against `getObservationRecordState`.

- [x] **Step 3: Wire both consumers from the app shell**

Pass `experiment.observationDrafts`, `experiment.setObservationDraft`, `experiment.confirmedObservationKeys`, and `experiment.confirmObservation` to `TestTrack`. Pass the draft map and setter to `ObservationTable`.

- [x] **Step 4: Run focused tests**

Run: `npm test -- --run src/features/friction-floor-test-station/components/ObservationTable.test.tsx src/features/friction-floor-test-station/FrictionFloorTestStationApp.test.tsx`
Expected: all focused tests pass.

### Task 4: Responsive visual system and learner copy

**Files:**
- Modify: `src/styles/friction-floor-test-station.css`
- Modify: `src/styles/friction-floor-ui.css`
- Modify: `src/data/changelog.ts`
- Modify: `README.md` or relevant docs only if behavior documentation needs updating

- [x] **Step 1: Add desktop workspace rules**

Create a two-column `.ff-track-workspace` grid, a sticky `.ff-inline-record`, and aligned result/record spacing without introducing a second accent color.

- [x] **Step 2: Add mobile rules**

At the existing mobile breakpoint, switch to one column, remove sticky positioning, preserve input width and 44px controls, and verify `scrollWidth` does not exceed the viewport.

- [x] **Step 3: Add reduced-motion-safe states**

Use existing `prefers-reduced-motion` rules so the new record panel does not introduce a mandatory animation.

- [x] **Step 4: Add the dated changelog entry**

Add a 2026-08-22 entry describing inline result recording and shared draft persistence.

### Task 5: Full verification and browser QA

**Files:**
- No new source files unless verification exposes a defect.

- [x] **Step 1: Run the full test suite**

Run: `npm test -- --run`
Expected: all test files and tests pass.

- [x] **Step 2: Run static checks**

Run: `npm run lint`, `npm run build`, and `git diff --check`.
Expected: exit code 0 for each command.

- [x] **Step 3: Run the real learner flow locally**

Start the Vite app and verify: select surface → run trial → wait for stop → see inline record panel → enter distance/zone → save record → select next surface → finish all trials → open record board and see the same values. Repeat at 390px width and inspect browser console errors/warnings.

- [x] **Step 4: Update the design spec status and implementation log**

Change the spec status to `구현·검증 반영됨` and append the verified behavior/date. Do not claim deployment unless separately approved.

## Verification note

2026-08-22 기준으로 전체 테스트 53개, 린트, 프로덕션 빌드, `git diff --check`, 모바일 390px 브라우저 흐름을 확인했다. 배포·커밋·푸시는 이 작업 범위에 포함하지 않았다.
