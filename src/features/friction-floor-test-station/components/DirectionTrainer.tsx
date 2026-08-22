import { useState } from 'react'
import { FEEDBACK_RULES } from '../../../data/feedbackRules'

type ArrowDir = 'left' | 'right' | null

type DirectionTrainerProps = {
  onComplete: () => void
  onBack?: () => void
}

export function DirectionTrainer({ onComplete, onBack }: DirectionTrainerProps) {
  const [motionDir, setMotionDir] = useState<ArrowDir>(null)
  const [frictionDir, setFrictionDir] = useState<ArrowDir>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [passed, setPassed] = useState(false)

  function handleCheck() {
    if (motionDir === null || frictionDir === null) {
      setFeedback('운동 방향과 마찰 방향을 모두 골라 주세요.')
      return
    }
    if (motionDir === 'right' && frictionDir === 'left') {
      setFeedback(null)
      setPassed(true)
      return
    }
    setFeedback(FEEDBACK_RULES['direction-opposite'])
  }

  return (
    <section className="ff-direction" aria-labelledby="ff-direction-title">
      <p className="ff-eyebrow">미션 0 · 방향 훈련</p>
      <h1 id="ff-direction-title">운동과 마찰 방향</h1>
      <p className="ff-note">
        물체가 오른쪽으로 움직일 때, 운동 화살표와 마찰 화살표를 올바르게
        놓아 보세요.
      </p>

      <div
        className="ff-direction-scene"
        aria-label={
          passed
            ? '물체가 멈춘 장면'
            : '물체가 오른쪽으로 움직이는 장면'
        }
      >
        <div className="ff-direction-track" aria-hidden="true">
          <div
            className={`ff-direction-object${passed ? ' is-stopped' : ''}`}
          >
            ■
          </div>
        </div>
        <p className="ff-direction-caption">
          {passed ? '물체 · 멈춤' : '물체 → 오른쪽 이동'}
        </p>
        {passed ? (
          <p className="ff-status-caption" aria-live="polite">
            지금 물체는 멈춘 상태예요
          </p>
        ) : null}
      </div>

      {!passed ? (
        <>
          <fieldset className="ff-dir-fieldset">
            <legend>운동 방향</legend>
            <div className="ff-dir-choices">
              <button
                type="button"
                className={`ff-btn${motionDir === 'left' ? ' is-active' : ''}`}
                aria-pressed={motionDir === 'left'}
                onClick={() => setMotionDir('left')}
              >
                ← 왼쪽
              </button>
              <button
                type="button"
                className={`ff-btn${motionDir === 'right' ? ' is-active' : ''}`}
                aria-pressed={motionDir === 'right'}
                onClick={() => setMotionDir('right')}
              >
                오른쪽 →
              </button>
            </div>
          </fieldset>

          <fieldset className="ff-dir-fieldset">
            <legend>마찰 방향</legend>
            <div className="ff-dir-choices">
              <button
                type="button"
                className={`ff-btn${frictionDir === 'left' ? ' is-active' : ''}`}
                aria-pressed={frictionDir === 'left'}
                onClick={() => setFrictionDir('left')}
              >
                ← 왼쪽
              </button>
              <button
                type="button"
                className={`ff-btn${frictionDir === 'right' ? ' is-active' : ''}`}
                aria-pressed={frictionDir === 'right'}
                onClick={() => setFrictionDir('right')}
              >
                오른쪽 →
              </button>
            </div>
          </fieldset>

          {feedback ? (
            <p className="ff-feedback" aria-live="polite">
              {feedback}
            </p>
          ) : null}

          <div className="ff-actions">
            {onBack ? (
              <button type="button" className="ff-btn" onClick={onBack}>
                미션 모음
              </button>
            ) : null}
            <button
              type="button"
              className="ff-btn ff-btn-primary gi-pulse"
              onClick={handleCheck}
            >
              확인하기
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="ff-direction-explain" aria-live="polite">
            <p>
              맞아요. 물체가 오른쪽으로 움직일 때 마찰은 왼쪽(운동을 방해하는
              방향)으로 작용합니다.
            </p>
            <p>
              물체가 멈춘 뒤에는 마찰 화살표를 계속 뒤로 미는 것처럼 두지
              않습니다. 움직이는 동안에만 마찰 방향을 표시하세요.
            </p>
          </div>
          <div className="ff-actions">
            <button
              type="button"
              className="ff-btn ff-btn-primary gi-pulse"
              onClick={onComplete}
            >
              미션 완료 · 모음으로
            </button>
          </div>
        </>
      )}
    </section>
  )
}
