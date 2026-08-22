import type { MissionId, SurfaceCard as SurfaceCardData } from '../../../data/types'
import { SurfaceCard } from './SurfaceCard'

const CONCEPT =
  '마찰은 서로 닿은 면이 미끄러질 때 운동을 방해하는 힘입니다.'

type ExperimentConditionPanelProps = {
  missionId: MissionId
  surfaces?: SurfaceCardData[]
  selectedSurfaceId?: string | null
  onSelectSurface?: (surfaceId: string) => void
  onNext: () => void
  onBack?: () => void
}

export function ExperimentConditionPanel({
  missionId,
  surfaces = [],
  selectedSurfaceId = null,
  onSelectSurface,
  onNext,
  onBack,
}: ExperimentConditionPanelProps) {
  const simple = missionId === 0
  const browseSurfaces =
    missionId === 1 ||
    missionId === 2 ||
    missionId === 3 ||
    missionId === 4

  let nextLabel = '다음'
  if (simple) nextLabel = '다음: 방향 훈련'
  else if (missionId === 1) nextLabel = '예측하기'
  else if (missionId === 2) nextLabel = '시험대로'
  else if (missionId === 3) nextLabel = '설계 비판으로'
  else if (missionId === 4) nextLabel = '예측하기'

  const canAdvance = simple || browseSurfaces || selectedSurfaceId !== null

  return (
    <section className="ff-condition" aria-labelledby="ff-condition-title">
      <p className="ff-eyebrow">미션 {missionId} · 조건 확인</p>
      <h1 id="ff-condition-title">시험 조건</h1>
      <p className="ff-concept">{CONCEPT}</p>

      <ul className="ff-condition-fixed">
        <li>
          <span className="ff-condition-label">물체</span>
          <span>
            {missionId === 4
              ? '나무 블록 (질량을 바꿔 비교)'
              : '나무 블록 (고정)'}
          </span>
        </li>
        <li>
          <span className="ff-condition-label">시험대</span>
          <span>평평한 면 (기울기 없음)</span>
        </li>
        <li>
          <span className="ff-condition-label">밀기</span>
          <span>
            {missionId === 3
              ? '밀기 힘을 약·보통·세게로 바꿔 비교'
              : '같은 힘으로 밀기'}
          </span>
        </li>
        <li>
          <span className="ff-condition-label">출발</span>
          <span>같은 출발점</span>
        </li>
        <li>
          <span className="ff-condition-label">표면</span>
          <span>
            {missionId === 3
              ? '나무판 고정'
              : missionId === 4
                ? '플라스틱 고정'
                : '미션별 표면 비교'}
          </span>
        </li>
      </ul>

      {simple ? (
        <p className="ff-note">
          이번 미션에서는 표면을 고르지 않습니다. 운동 방향과 마찰 방향만
          연습합니다.
        </p>
      ) : (
        <>
          {missionId === 1 ? (
            <p className="ff-note">
              플라스틱·나무·고무 세 표면을 모두 시험합니다. 표면 카드를 눌러
              살펴본 뒤 예측으로 이동하세요.
            </p>
          ) : null}
          {missionId === 2 ? (
            <p className="ff-note">
              플라스틱·나무·고무·천 네 표면을 모두 이 미션에서 시험합니다.
              미션 1 결과를 이어받지 않고 새로 실행합니다. 표면을 살펴본 뒤
              시험대로 이동하세요.
            </p>
          ) : null}
          {missionId === 3 ? (
            <p className="ff-note">
              같은 나무판에서 밀기 힘만 바꿉니다. 먼저 잘못된 실험 설계를 찾은
              뒤, 힘 단계별 시험을 합니다.
            </p>
          ) : null}
          {missionId === 4 ? (
            <p className="ff-note">
              같은 플라스틱·같은 밀기 힘에서 질량(가벼움/보통)만 바꿉니다.
              표면 비교가 아니라 질량 비교임을 기억하세요.
            </p>
          ) : null}
          <div className="ff-surface-grid" role="group" aria-label="표면 선택">
            {surfaces.map((surface) => (
              <SurfaceCard
                key={surface.id}
                surface={surface}
                selectable
                selected={selectedSurfaceId === surface.id}
                onSelect={onSelectSurface}
              />
            ))}
          </div>
        </>
      )}

      <div className="ff-actions">
        {onBack ? (
          <button type="button" className="ff-btn" onClick={onBack}>
            미션 모음
          </button>
        ) : null}
        <button
          type="button"
          className="ff-btn ff-btn-primary gi-pulse"
          onClick={onNext}
          disabled={!canAdvance}
        >
          {nextLabel}
        </button>
      </div>
    </section>
  )
}
