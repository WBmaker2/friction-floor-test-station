# 마찰 바닥 실험실 전면 개선 구현 계획

## 목표

기존 정적 학습 앱의 핵심 학습 계약을 유지하면서 학습 피드백, 상태 전환, 접근성, 시각 계층, 코드 품질, 문서와 배포 검증을 차례로 보강한다.

## 승인된 범위

1. **학습 흐름·상태**
   - 예측값과 실제 실험 결과를 비교하고 다음 행동으로 연결되는 피드백을 제공한다.
   - 보고서에서 표면·거리·효과의 모순된 조합을 막고, 학생 관찰 기록을 실제 입력 흐름으로 바꾼다.
   - 실험 타이머 정리와 오류 메시지를 보강한다.
2. **접근성·UI**
   - 화면 전환 시 스크롤·포커스를 초기화하고 라이브 안내를 정리한다.
   - 업데이트 모달의 포커스를 복원하고 main/skip-link를 제공한다.
   - 중요한 다음 단계 버튼에 `gi-pulse` 효과를 적용하고 reduced-motion을 보장한다.
   - 시작 화면과 실험 화면을 CSS 기반 실험대/트랙 시각 구조로 개선한다.
   - 기술용 패턴 문자열을 학생 화면에서 제거한다.
3. **코드·구성·문서**
   - 500줄을 넘는 스타일 파일을 기능별로 분리한다.
   - ESLint 9 구성을 추가하고 CI에 lint를 포함한다.
   - favicon, 메타데이터, 외부 폰트 의존성을 정리한다.
   - README, TESTING, 실행 계획·업데이트 기록을 현재 구현 상태에 맞춘다.
4. **검증**
   - 변경된 순수 로직과 주요 React 흐름에 회귀 테스트를 추가한다.
   - 테스트·린트·빌드와 로컬 브라우저 스모크를 순서대로 실행한다.

## 주요 대상 파일

- `src/features/friction-floor-test-station/components/PredictionPanel.tsx`
- `src/features/friction-floor-test-station/components/ReportCard.tsx`
- `src/features/friction-floor-test-station/components/ObservationTable.tsx`
- `src/features/friction-floor-test-station/components/FrictionFloorTestStationApp.tsx`
- `src/features/friction-floor-test-station/components/ChangelogModal.tsx`
- `src/features/friction-floor-test-station/components/StartScreen.tsx`
- `src/features/friction-floor-test-station/components/SurfaceCard.tsx`
- `src/features/friction-floor-test-station/hooks/useFrictionExperiment.ts`
- `src/data/changelog.ts`, `src/data/*test.ts`, `src/lib/*test.ts`
- `src/styles/friction-floor-test-station.css`, 신규 분리 스타일 파일
- `eslint.config.js`, `index.html`, `public/favicon.svg`, `.github/workflows/deploy-pages.yml`
- `README.md`, `TESTING.md`, 기존 `docs/superpowers/{plans,specs}/*.md`

## 불변 조건

- 백엔드, 로그인, 개인정보 수집, 서버 저장 기능은 추가하지 않는다.
- 기존 정적 배포 경로(`/friction-floor-test-station/`)와 동일 물체·밀기·출발·변인 통제 학습 계약을 유지한다.
- 학생 화면의 한국어 어휘와 실험 결과 데이터 계약을 임의로 바꾸지 않는다.
- 버튼은 최소 44px 터치 영역을 유지하며, `prefers-reduced-motion`에서 애니메이션을 억제한다.
- 한 파일은 500줄 미만으로 유지한다.

## 수용 기준

- 예측 제출 후 해당 실험 결과에서 예측 일치/차이와 이유를 확인할 수 있다.
- 보고서에서 선택 가능한 조합이 실제 결과와 일치하고, 불완전하거나 모순된 조합은 완료되지 않는다.
- 학생이 관찰값을 직접 기록하고 기록 완료 상태를 확인할 수 있다.
- 화면 전환 후 새 화면의 제목이 포커스되고 스크롤 위치가 상단으로 이동한다.
- 업데이트 내역 버튼을 열고 닫은 뒤 호출 버튼으로 포커스가 돌아온다.
- 중요한 단계 버튼에 `gi-pulse`가 적용되고 reduced-motion 환경에서 과도한 애니메이션이 없다.
- `npm test -- --run`, `npm run lint`, `npm run build`가 모두 성공한다.
- 실제 로컬 브라우저에서 시작→미션→예측/실험→기록→보고 흐름과 모바일 폭을 확인한다.

## 진행 기록

| 날짜 | 단계 | 기록 |
| --- | --- | --- |
| 2026-08-22 | 계획 승인 | 사용자가 전체 개선안의 순차 구현을 승인함. 현재 `main` 체크아웃은 시작 시 깨끗했음. |

## 위험과 대응

- 기존 상태 전환은 여러 컴포넌트가 공유하므로 로직 변경마다 관련 테스트와 전체 테스트를 함께 실행한다.
- 관찰 기록 입력은 기존 자동 결과 표시를 보존하면서 학생 입력을 추가해 학습 흐름이 끊기지 않게 한다.
- CSS 분리는 시각 변경보다 파일 경계 정리가 목적이며, 빌드와 브라우저 스모크로 누락을 확인한다.
- Pages 배포는 이번 구현·검증 범위에 포함하되, push/deploy는 별도 외부 상태 변경이므로 완료 시점에 사용자의 명시적 진행 승인을 확인한다.

## 구현 기록

- 2026-08-22: 예측-실제 결과 피드백, 보고서 표면·거리 종속 선택, 관찰값 직접 입력과 판정, 시험 타이머 정리를 구현했다.
- 2026-08-22: 화면 전환 포커스·스크롤, main/skip-link, 모달 포커스 복원, `gi-pulse`, 시작 화면 실험대 시각 구조, 업데이트 내역을 반영했다.
- 2026-08-22: ESLint 9 flat config, CI lint, favicon/메타데이터, 스타일·컴포넌트 분리, README/TESTING을 추가했다.
- 2026-08-22: 초기 키보드 포커스를 빼앗지 않도록 StrictMode 경계를 보강하고, 마지막 시험이 실행 중일 때 기록판 이동을 막았다.

## 검증 기록

- 자동: `npm test -- --run` 16개 파일·47개 테스트 통과.
- 정적: `npm run lint`, `npm run build`, `git diff --check` 통과.
- 보안: `npm audit --omit=dev --audit-level=high` 취약점 0건; 위험한 HTML/실행/네트워크·저장 sink 검색 결과 없음.
- 브라우저: 로컬 Vite에서 시작→미션 0→미션 1→예측→시험→관찰 흐름, 모달 포커스 복원, 390px 모바일 가로 넘침 없음, 콘솔 error/warning 없음 확인.
