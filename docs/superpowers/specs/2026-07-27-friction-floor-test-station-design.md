# 마찰 바닥 시험장 — 설계 스펙

| 항목 | 내용 |
|---|---|
| 상태 | 구현·개선 반영됨 (2026-08-22) |
| 작성일 | 2026-07-27 |
| 근거 문서 | `2026-07-27-friction-floor-test-station-mvp.md` |
| 대상 | 초등 3~4학년 과학 |
| 핵심 주제 | 같은 물체·같은 밀기 조건에서 표면만 바꿔 이동 거리·멈춤을 비교하고, 마찰이 운동을 방해함을 근거로 설명 |

## 1. 결정 요약

| 결정 | 선택 |
|---|---|
| 범위 | 전체 MVP — 미션 0~5 |
| 형태 | Vite + React + TypeScript 웹앱 (서버 없음) |
| 시각 | 실험실 스테이션 (청록·슬레이트, 또렷한 라벨·눈금) |
| 진행 | 혼합 — 미션 0→2 순서 잠금, 미션 2 완료 후 허브에서 3·4·5·복습 자유 선택 |
| 아키텍처 | 상태머신 + 단일 셸 (라우터 없음) |

## 2. 학습 초점과 비범위

### 2.1 고유 학습 단위

`한 변인만 바꾸기 → 운동 결과 측정 → 마찰의 영향 설명`

### 2.2 제외 (기존 앱과 중복 방지)

- 수송 수단 부품·하중·에너지원 조합
- 시소·받침점·회전 균형
- 물 순환·장치 재설계
- 소리 전달·차단 재료
- 생활도구 부품 개선·사용성 점수

### 2.3 개념 계약

- 반복 표시 문장: `마찰은 서로 닿은 면이 미끄러질 때 운동을 방해하는 힘입니다.`
- 물체가 오른쪽 이동 → 마찰 화살표는 왼쪽. 정지 후에는 계속 뒤로 미는 화살표를 표시하지 않음.
- `거칠수록 항상 마찰이 크다`를 정답으로 만들지 않음. 표면 느낌은 관찰 단서, 결과는 해당 가상 시험 조건으로 한정.
- 모든 결과에 `이 가상 시험 조건에서` 범위를 표시. 실제 제동·안전 거리 예측 앱이 아님.

## 3. 아키텍처

### 3.1 스택

- Vite + React + TypeScript
- 브라우저에서만 실행, 외부 API·서버·개인정보 저장 없음
- 새로고침 시 상태 초기화. 결과 카드 텍스트 복사는 선택 제공

### 3.2 디렉터리

```text
src/
  data/
    surfaceCards.ts
    frictionMissions.ts
    trialResults.ts
    feedbackRules.ts
    changelog.ts
  lib/
    frictionTrial.ts
    variableControl.ts
    missionProgress.ts
    accessibilityLabels.ts
    predictionFeedback.ts
    reportValidation.ts
    observationRecord.ts
  features/friction-floor-test-station/
    FrictionFloorTestStationApp.tsx
    useFrictionExperiment.ts
    components/
      StartScreen.tsx
      MissionHub.tsx
      ExperimentConditionPanel.tsx
      SurfaceCard.tsx
      PredictionPanel.tsx
      TestTrack.tsx
      ObservationTable.tsx
      ReportCard.tsx
      DirectionTrainer.tsx
      DesignCritiquePanel.tsx
      ChangelogModal.tsx
      ChoiceBlock.tsx
      observationContent.ts
      missionSteps.ts
  styles/
    friction-floor-test-station.css
    friction-floor-direction.css
    friction-floor-ui.css
```

규칙: 시험 엔진·데이터·UI 분리. 단일 파일 500줄 이하.

### 3.3 상태머신

```text
screen: start | hub | condition | predict | track | record | report | direction | design-critique
missionId: 0 | 1 | 2 | 3 | 4 | 5
completedMissions: Set<missionId>
```

**잠금 규칙 (`missionProgress`)**

- 미션 0, 1, 2는 직전 미션 완료 전 진입 불가 (시작 직후는 0만 가능).
- 미션 2 완료 후 허브에서 3, 4, 5 및 완료 미션 복습 자유 선택.
- 복습 시 기존 완료 상태는 유지. 진행 중 시행 데이터만 해당 미션 세션 기준으로 갱신.

**시험 엔진**

```ts
type TrialQuery = {
  surfaceId: string;
  pushStrength?: PushCondition['pushStrength'];
  massLevel?: PushCondition['massLevel'];
};

function getTrialResult(mission: FrictionMission, query: TrialQuery): TrialResult
```

- 미션의 `fixedResults`에서만 조회. 물리 시뮬레이션 없음.
- **미션 0~2·5:** `surfaceId`로 매칭 (해당 미션의 기본 `pushCondition`과 일치하는 행).
- **미션 3:** 동일 `surfaceId` + `pushStrength`(`weak` | `medium` | `strong`)로 매칭.
- **미션 4:** 동일 `surfaceId` + `massLevel`(`light` | `medium`)로 매칭.
- 동일 쿼리 재실행 → 동일 결과.
- 매칭 행 없음 → 에러(호출부에서 안내 후 이전 단계).

## 4. 화면과 컴포넌트

| 화면 | 컴포넌트 | 역할 |
|---|---|---|
| 시작 | `StartScreen` | 제목, 가상 시험·안전 안내, 업데이트 내역, 시작(미션 0 또는 허브) |
| 허브 | `MissionHub` | 미션 0~5 카드, 잠금/완료, 복습 진입 |
| 조건 확인 | `ExperimentConditionPanel` + `SurfaceCard` | 고정 변인 확인 + 표면 선택 |
| 예측 | `PredictionPanel` | 표면별 예상 거리·멈춤 구역 |
| 시험대 | `TestTrack` | 표면 무늬, 물체 이동, 운동/마찰 화살표, 실행 |
| 기록판 | `ObservationTable` | 거리·멈춤 구역 표, 비교 분류 카드 |
| 방향 훈련 | `DirectionTrainer` | 미션 0 전용 화살표 배치 |
| 설계 비판 | `DesignCritiquePanel` | 미션 3 잘못된 실험 탐지·재설계 |
| 보고서 | `ReportCard` | 조건·예측·관찰·방향·근거 문장 조립, 복사 |
| 공통 | `ChangelogModal` | 업데이트 내역 |

### 4.1 미션별 화면 조합

| 미션 | screen 전이 | 조작·데이터 |
|---|---|---|
| 0 마찰 방향 훈련 | `condition`(간단) → `direction` → 완료 | 화살표 배치. 시험 엔진 호출 없음 |
| 1 표면 하나씩 비교 | `condition` → `predict` → `track` → `record` | 플라스틱·나무·고무만 시험. 세션에 3건 `TrialResult` 저장 |
| 2 결과 기록판 | `condition` → `track` → `record` | **네 표면 모두** 이 미션에서 시험(또는 미실행 표면만 `track`). 미션 1 세션 값을 이어받지 않음 — 미션 2 `fixedResults` 4건으로 표를 채움. 이후 분류·근거 카드 |
| 3 힘을 같게 | `condition` → `design-critique` → `track` → `record` | (1) 카드로 “잘못된 실험”(표면+힘 동시 변경) 고르기 (2) 같은 표면에서 힘 weak/medium/strong 세 번 `track` (3) 왜 힘을 같게 해야 하는지 문장 선택. `screen`에 `design-critique` 추가 |
| 4 질량을 바꾸면 | `condition` → `predict` → `track` → `record` | 같은 표면·같은 힘, 질량 light/medium 두 번 시험. 결론 카드: “표면이 아니라 질량을 바꿈” 필수 |
| 5 마찰 연구 보고서 | `report` | 데이터 소스는 **미션 2 `fixedResults` 4건 고정**. 허브에서 미션 5만 다시 열어도 동일 세트를 사용(별도 “비교 세트 고르기” UI 없음). 문장 조립·결과 텍스트 복사. **기록 삭제는 없음** — 다시 보기·문장 수정만 |

`screen` 전체: `start | hub | condition | predict | track | record | report | direction | design-critique`

### 4.2 조작

- 넓은 화면: 카드 클릭 + 시험 버튼.
- 작은 화면: `표면 선택 → 예측 → 실행 → 결과` 단계형.
- 드래그로 힘 조절 금지. 고정 힘 단계 버튼만 사용.
- 실행 중 버튼 비활성 + 상태 문구. 결과 숫자는 숨기지 않음.
- `prefers-reduced-motion`: 애니 대신 전후 정적 표시.

### 4.3 시각 언어

- 실험실 스테이션: 청록·슬레이트, 또렷한 라벨·눈금.
- 표면: 색 + 무늬 + 이름 + 설명 (색만 사용 금지).
- 운동/마찰 화살표: 서로 다른 모양과 텍스트 라벨.
- `거칠기`와 `마찰` 범례를 동일 색상 축으로 합치지 않음.

## 5. 데이터 모델

```ts
type SurfaceKind = 'plastic' | 'wood' | 'rubber' | 'fabric';

type SurfaceCard = {
  id: string;
  name: string;
  kind: SurfaceKind;
  description: string;
  visualPattern: string;
  virtualFrictionLevel: 'low' | 'medium' | 'high';
};

type PushCondition = {
  objectId: string;
  massLevel: 'light' | 'medium';
  pushStrength: 'same' | 'weak' | 'medium' | 'strong'; // 미션 3에서만 weak/medium/strong 사용
  startPosition: number;
  slope: 'flat';
};

type TrialResult = {
  surfaceId: string;
  /** 미션 3에서만 구분. 그 외 미션은 생략하거나 'same' */
  pushStrength?: PushCondition['pushStrength'];
  /** 미션 4에서만 구분. 그 외 미션은 생략하거나 기본 massLevel */
  massLevel?: PushCondition['massLevel'];
  distanceCm: number;
  stopZone: 1 | 2 | 3 | 4 | 5;
  direction: 'right';
  reasonTags: string[];
};

type FrictionMission = {
  /** 미션 번호와 동일: '0' | '1' | '2' | '3' | '4' | '5' */
  id: '0' | '1' | '2' | '3' | '4' | '5';
  title: string;
  surfaces: SurfaceCard[];
  pushCondition: PushCondition;
  fixedResults: TrialResult[];
  requiredEvidenceIds: string[];
  acceptedExplanations: string[];
};
```

상태의 `missionId`(0~5)와 `FrictionMission.id`는 `String(missionId)`로 대응한다.

### 5.1 표면 카드 (가상 경향)

| 표면 | 역할 | 가상 결과 경향 | 예시 distanceCm | 예시 stopZone |
|---|---|---|---|---|
| 매끄러운 플라스틱 | 기준 | 비교적 멀리 | 80 | 5 |
| 나무판 | 비교 | 중간 | 55 | 3 |
| 고무 매트 | 재료와 마찰 구분 | 짧게 | 30 | 2 |
| 거친 천 | 근거 설명 | 짧게 | 28 | 2 |

가상 경향은 실제 재료 전체 법칙이 아니라 이 시험대의 고정 자료이다. 구현 시 `trialResults.ts`에 위 예시를 시드로 두고 과학 검수 후 조정한다. 고무와 천은 거리·구역이 비슷할 수 있으며, “거칠수록 항상 더 짧다”로 해석되지 않게 피드백으로 보완한다.

## 6. 판정과 피드백

### 6.1 예측

- 결과와 같은 방향이면 `결과를 예상했어요`.
- 달라도 관찰 후 근거로 수정하면 학습 성공.

### 6.2 변인 통제

인정 조건: 표면만 다름 + 물체·질량·출발점·밀기 힘·평평한 시험대 동일.

위반 시: `표면만 비교하려면 물체와 밀기 힘도 같아야 해요.` 등 절차 중심 피드백.

### 6.3 미션별 통과

| 미션 | 통과 기준 |
|---|---|
| 0 | 운동·마찰 방향 화살표를 올바르게 배치 |
| 1 | 세 표면 시험 실행 + 비교 질문에 결과 근거 선택 |
| 2 | 네 표면 기록 + 거리/멈춤 근거 분류 (이름만으로 단정 시 교정) |
| 3 | 두 변인 동시 변경 설계를 찾아 고침 + 힘 통제 이유 설명 |
| 4 | “이번 미션에서는 표면이 아니라 물체 질량을 바꿨다” 결론 |
| 5 | 조건·관찰·마찰 방향·결론 문장 틀 완성 |

### 6.4 근거 문장 틀 (조립만, 자유 입력 없음)

- `물체는 ___ 방향으로 움직였고, 마찰은 ___ 방향으로 작용했습니다.`
- `___ 조건은 같고 ___만 달라서 표면의 영향을 비교할 수 있습니다.`
- `___ 표면에서 ___cm 이동했으므로 ___ 표면보다 더 멀리/짧게 움직였습니다.`
- `이 결과는 마찰이 물체의 운동을 ___하는 데 영향을 주었다는 근거입니다.`
- 미션 5 마무리: `같은 조건에서 ___ 표면의 물체가 ___cm 이동했습니다. 이는 운동을 방해하는 마찰의 영향으로 ___했다고 설명할 수 있습니다.`

### 6.5 피드백 매핑 (요약)

| 상황 | 피드백 |
|---|---|
| 방향 반대 | 마찰은 움직임을 방해하는 방향 |
| 표면 외 조건 변경 | 물체·힘도 같아야 함 |
| 거리만 보고 판단 | 멈춤 위치도 함께 |
| 거칠기 단정 | 느낌과 결과가 항상 같지 않음. 시험 결과로 말하기 |
| 두 변인 동시 변경 | 한 가지 조건만 바꾸기 |
| 근거 충분 | 조건을 같게 하고 마찰 역할을 설명함 |

## 7. 오류·접근성

### 7.1 오류

- 잠긴 미션 진입 → 안내 후 허브/이전 미션.
- 미등록 표면 → 안내 후 조건 화면.
- 복사 실패 → 재시도 안내.
- 새로고침 → 전체 초기화.

### 7.2 접근성

- 터치 영역 44px 이상.
- 키보드만으로 표면 선택·예측·실행·결과 확인.
- 낭독 라벨 예: `고무 매트, 이동 거리 35cm, 멈춤 구역 2`.
- 소형 화면: 시험대와 기록표 세로 배치.
- 색·애니메이션 없이도 결과 이해 가능.

## 8. 검증 계획

### 8.1 단위

- `getTrialResult` 정확·거부·결정성.
- 변인 통제 인정/경고.
- 미션 잠금: 0→2 순서, 2 완료 후 3~5 개방.

### 8.2 콘텐츠

- 거칠기=마찰 단정 문구 없음.
- 가상 범위 문구 존재.
- 거리와 멈춤 구역 모순 없음.
- 수송·소리·균형 활동으로 확장되지 않음.

### 8.3 UI 스모크

- 시작 → 0~2 순서 → 허브 → 3~5 → 보고서.
- 예측 수정·결과 다시 보기.
- 모바일 단계형 흐름.
- 키보드·낭독 라벨.
- 업데이트 내역 열기/닫기.
- 새로고침 후 초기 상태.

## 9. 완료 조건

- 서버 없이 미션 0~5 실행.
- 표면 비교 시 물체·힘·출발점 고정.
- 예측 → 시험 → 거리·멈춤 관찰.
- 운동/마찰 방향 구분.
- 기록표 비교 + 보고서 문장 조립.
- 거칠기 오개념 강화 없음.
- 실험실 스테이션 톤 + 혼합 진행(C).
- 접근성·업데이트 내역·파일 500줄 이하.
- 단위·콘텐츠·UI 스모크 통과.

## 10. 초기 구현 순서 (완료)

초기 구현 순서는 현재 소스에 반영되었습니다. 2026-08-22의 학습·접근성·품질 개선 순서는 최신 개선 구현 계획을 따릅니다.

1. Vite+React+TS 스캐폴드와 실험실 스테이션 CSS 토큰
2. 표면·미션·고정 결과·피드백 데이터 + 단위 테스트 뼈대
3. `frictionTrial` / `variableControl` / `missionProgress`
4. 앱 셸·상태머신·시작·허브·업데이트 내역
5. 미션 0 방향 훈련
6. 미션 1 조건·예측·시험대·기록
7. 미션 2 기록판
8. 미션 3·4
9. 미션 5 보고서·복사
10. 접근성·모바일·콘텐츠 검수·스모크

커밋·푸시·배포는 사용자가 별도 요청할 때만 수행한다.
