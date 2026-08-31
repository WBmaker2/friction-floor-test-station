# 학습자 문구 감사 장부

- 점검일: `2026-08-31`
- 대상 학년: 초3~4
- 범위: 실제 브라우저 핵심 경로 + 정적 문구 후보 수집기 결과
- 원칙: 과학 용어·단위·고정 결과·가상 시험 범위는 보존하고, 행동 문구와 인지 부담만 다듬음
- 후보 수집 결과: `596`개 후보. 후보 수집은 인증이 아니므로 아래 실제 상태 증거와 함께 판정함.

| issue-id | screen/state · surface | source/evidence | before | after | difficulty signals | 학습 의미·정확성 | probe / verification | status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EDU-LANG-001 | start · eyebrow | `StartScreen.tsx` | `가상 실험실 · TRIAL 01` | `가상 실험실 · 첫 실험` | technical-or-internal | 의미 보존 yes / 정확성 confirmed | 영문 대신 첫 실험으로 즉시 이해됨. 시작 화면 브라우저 확인 | fixed |
| EDU-LANG-002 | start · concept | `StartScreen.tsx` | 같은 물체를 같은 힘으로 밀고, 바닥이 운동을 어떻게 바꾸는지 관찰해 보세요. | 같은 물체를 같은 힘으로 밀고, 바닥이 물체의 움직임을 어떻게 바꾸는지 관찰해 보세요. | ambiguous-reference | 의미 보존 yes / 교과 용어 보존 yes | “운동”의 가리키는 대상이 물체의 움직임으로 명확해짐. 시작 화면 확인 | fixed |
| EDU-LANG-003 | start · scope note | `StartScreen.tsx` | 이 앱은 실제 제동이 아닌 가상 시험입니다. 화면의 이동 거리는 미리 정해진 결과이며, 실제 도로·차량 제동과는 다릅니다. | 가상 시험이에요. 화면의 결과는 미리 정한 값이며, 실제 도로·차량 제동 결과가 아니에요. | long-or-dense, multiple-conditions | 가상 모델 경계·안전 사실 보존 yes | 실제 도로·차량 제동이 아님을 유지. 375px 시작 화면 확인 | fixed |
| EDU-LANG-004 | condition · mission 0 surface row | `ExperimentConditionPanel.tsx` | 미션별 표면 비교 | 표면 없음 · 방향만 연습 | ambiguous-reference | 미션 0의 실제 조건 보존 yes | 표면을 고르지 않는다는 단서 제공. 조건 화면 확인 | fixed |
| EDU-LANG-005 | condition · mission 1 note | `ExperimentConditionPanel.tsx` | 플라스틱·나무·고무 세 표면을 모두 시험합니다. 표면 카드를 눌러 살펴본 뒤 예측으로 이동하세요. | 세 표면을 모두 시험합니다. 카드를 살펴본 뒤 예측을 골라 보세요. | multiple-actions, long-or-dense | 대상·순서·표면 수 보존 yes | “카드를 보고 예측을 고른다”로 축약. 미션 1 조건 화면 확인 | fixed |
| EDU-LANG-006 | predict · instruction | `PredictionPanel.tsx` | 같은 물체·같은 힘으로 밀어요. 바닥만 바꿉니다. 각 바닥에서 얼마나 멀리 갈지 골라 보세요. | 물체와 미는 힘은 같게 해요. 바닥만 바꿔요. 각 바닥에서 어디까지 갈지 골라 보세요. | multiple-conditions, abstract-or-formal | 한 변수(표면)와 예측 행동 보존 yes | 예측 화면에서 표면만 바꾼다는 지시 확인 | fixed |
| EDU-LANG-007 | predict · choice hint | `PredictionPanel.tsx` | 멀리까지 갈 것 같아요 / 중간쯤 갈 것 같아요 / 금방 멈출 것 같아요 | 많이 이동할 것 같아요 / 중간쯤 이동할 것 같아요 / 금방 멈출 것 같아요 | repeated-explanation | 거리 예측 의미 보존 yes | 예측 선택 접근 가능한 이름과 375px 한 행 배치 확인 | fixed |
| EDU-LANG-008 | track · inline instruction | `InlineObservationRecord.tsx` | 시험대에서 본 값을 직접 적어 보세요. 먼저 관찰하고 기록하면 다음 시험을 할 수 있어요. | 방금 멈춘 곳을 보고 두 값을 적어 보세요. 기록하면 다음 시험을 할 수 있어요. | long-or-dense, multiple-actions | 거리·멈춤 구역 입력 의도 보존 yes | 두 입력을 찾고, 결과 종료 후 첫 입력으로 이동하는 경로 확인 | fixed |
| EDU-LANG-009 | predict/condition · mass term | `ExperimentConditionPanel.tsx:57-61`, `PredictionPanel.tsx:55-61` | 질량 / 보통 질량 | 질량(정확한 학년용 풀이는 교과 검토 후 결정) | missing-term-explanation, human-review | 용어 정확성 human-review | 질량과 무게를 혼동하지 않는 교사 확인이 필요. 자동 치환하지 않음 | open |
| EDU-LANG-010 | report · completion/next action | `ReportCard.tsx` | 문장 두 개만 칩으로 채워 보세요. / 미션 완료 | 미션 2 결과를 보며 문장 두 개를 완성해 보세요. / 미션 완료 | repeated-explanation | 보고서 근거·완료 의미 보존 yes | 칩 선택→미리보기→완료 흐름의 안내 문구 확인 | fixed |

## 적용 원칙

- “마찰”, “이동 거리(cm)”, “멈춤 구역”, “질량”처럼 교과 의미가 있는 표현은 삭제하지 않습니다.
- `질량`의 쉬운 풀이는 무게와 혼동할 가능성이 있어 교사 검토 없이 바꾸지 않습니다.
- 오답 문구는 정답만 말하지 않고 다음에 볼 근거와 재시도 행동을 남깁니다.
- 문구 변경 후 정상·오답·빈 입력·완료 상태를 같은 viewport에서 다시 확인합니다.
