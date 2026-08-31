import type { RefObject } from 'react'

type StartScreenProps = {
  onStart: () => void
  onHub: () => void
  onChangelog: () => void
  changelogButtonRef?: RefObject<HTMLButtonElement | null>
}

export function StartScreen({
  onStart,
  onHub,
  onChangelog,
  changelogButtonRef,
}: StartScreenProps) {
  return (
    <section className="ff-start" aria-labelledby="ff-start-title">
      <div className="ff-start-hero ff-lab-split">
        <div className="ff-start-copy">
          <p className="ff-eyebrow">가상 실험실 · 첫 실험</p>
          <h1 id="ff-start-title">마찰 바닥 시험장</h1>
          <p className="ff-concept">
            같은 물체를 같은 힘으로 밀고, 바닥이 물체의 움직임을 어떻게 바꾸는지
            관찰해 보세요.
          </p>
          <p className="ff-note ff-scope-note">
            <strong>가상 시험이에요.</strong> 화면의 결과는 미리 정한 값이며, 실제
            도로·차량 제동 결과가 아니에요.
          </p>
          <div className="ff-actions">
            <button
              type="button"
              className="ff-btn ff-btn-primary gi-pulse"
              onClick={onStart}
            >
              시작하기
            </button>
            <button type="button" className="ff-btn" onClick={onHub}>
              미션 모음
            </button>
            <button
              ref={changelogButtonRef}
              type="button"
              className="ff-btn"
              onClick={onChangelog}
            >
              업데이트 내역
            </button>
          </div>
        </div>

        <div
          className="ff-lab-visual"
          role="img"
          aria-label="나무 블록이 바닥 트랙을 따라 이동하고 멈춤 구역에서 멈추는 가상 시험대"
        >
          <div className="ff-lab-visual-meta">
            <span>마찰 시험대</span>
            <span>평평한 시험대</span>
          </div>
          <div className="ff-lab-surface" aria-hidden="true" />
          <div className="ff-lab-lane" aria-hidden="true">
            <span className="ff-lab-start-mark">출발</span>
            <span className="ff-lab-block" />
            <span className="ff-lab-stop-mark">멈춤 구역</span>
          </div>
          <div className="ff-lab-legend" aria-hidden="true">
            <span><i className="ff-lab-dot ff-lab-dot--motion" />운동 →</span>
            <span><i className="ff-lab-dot ff-lab-dot--friction" />← 마찰</span>
          </div>
        </div>
      </div>
    </section>
  )
}
