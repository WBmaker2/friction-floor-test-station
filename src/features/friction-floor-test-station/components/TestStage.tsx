import type { CSSProperties } from 'react'
import type {
  SurfaceCard as SurfaceCardData,
  TrialResult,
} from '../../../data/types'
import type { PredictionFeedback } from '../../../lib/predictionFeedback'

const PUSH_LABELS: Record<string, string> = {
  weak: '약하게',
  medium: '보통',
  strong: '세게',
}

const MASS_LABELS: Record<string, string> = {
  light: '가벼움',
  medium: '보통 질량',
}

type TestStageProps = {
  surfaces: SurfaceCardData[]
  displayResult: TrialResult | null
  displaySurface: SurfaceCardData | null
  predictionFeedback: PredictionFeedback | null
  sessionResults: TrialResult[]
  running: boolean
  forceMode: boolean
  massMode: boolean
  objectProgress: number
  aria: string
}

function surfaceName(
  surfaces: SurfaceCardData[],
  surfaceId: string,
): string {
  return surfaces.find((surface) => surface.id === surfaceId)?.name ?? surfaceId
}

export function TestStage({
  surfaces,
  displayResult,
  displaySurface,
  predictionFeedback,
  sessionResults,
  running,
  forceMode,
  massMode,
  objectProgress,
  aria,
}: TestStageProps) {
  const patternClass = displaySurface
    ? `ff-surface-pattern ff-surface-pattern--${displaySurface.visualPattern}`
    : 'ff-surface-pattern'

  return (
    <div
      className={`ff-test-stage${running ? ' is-running' : ''}${displayResult && !running ? ' is-stopped' : ''}`}
      style={{ '--ff-trial-end': `${objectProgress}%` } as CSSProperties}
      aria-label={aria}
    >
      <div
        className={`ff-test-bed ${patternClass}`}
        aria-hidden="true"
        title={displaySurface ? `${displaySurface.name} 표면` : undefined}
      />
      <div className="ff-test-lane" aria-hidden="true">
        <div className="ff-zone-ruler">
          {[1, 2, 3, 4, 5].map((zone) => (
            <span key={zone} className="ff-zone-tick">
              {zone}
            </span>
          ))}
        </div>
        <div
          className="ff-test-object"
          style={
            displayResult && !running
              ? { left: `${objectProgress}%` }
              : undefined
          }
          data-progress={objectProgress}
        >
          <span className="ff-test-block" title="나무 블록" />
        </div>
      </div>

      {running ? (
        <div className="ff-direction-arrows" aria-hidden="true">
          <span className="ff-arrow ff-arrow-motion" data-dir="right">
            운동 →
          </span>
          <span className="ff-arrow ff-arrow-friction" data-dir="left">
            ← 마찰
          </span>
        </div>
      ) : null}

      {displayResult && !running ? (
        <p className="ff-status-caption" aria-live="polite">
          지금 물체는 멈춘 상태예요
        </p>
      ) : null}

      <div className="ff-test-result" aria-live="polite">
        {displayResult ? (
          <>
            <p>
              {surfaceName(surfaces, displayResult.surfaceId)}
              {displayResult.pushStrength
                ? ` · 힘 ${PUSH_LABELS[displayResult.pushStrength] ?? displayResult.pushStrength}`
                : ''}
              {displayResult.massLevel
                ? ` · 질량 ${MASS_LABELS[displayResult.massLevel] ?? displayResult.massLevel}`
                : ''}{' '}
              · 이동 거리 <strong>{displayResult.distanceCm}cm</strong>
              {' · '}
              멈춤 구역 <strong>{displayResult.stopZone}</strong>
            </p>
            <div
              className="ff-result-bar"
              aria-hidden="true"
              title={`이동 ${displayResult.distanceCm}cm`}
            >
              <div
                className="ff-result-bar-fill"
                style={{ width: `${Math.min(100, displayResult.distanceCm)}%` }}
              />
            </div>
            {predictionFeedback ? (
              <p
                className={`ff-prediction-feedback${predictionFeedback.matched ? ' is-match' : ' is-different'}`}
              >
                <strong>
                  {predictionFeedback.matched ? '예측 확인' : '예측 돌아보기'}
                </strong>{' '}
                {predictionFeedback.message}
              </p>
            ) : null}
            {sessionResults.length > 1 ? (
              <ul className="ff-result-bars" aria-label="지금까지 결과 비교">
                {sessionResults.map((row, index) => (
                  <li
                    key={`${row.surfaceId}-${row.pushStrength ?? ''}-${row.massLevel ?? ''}-${index}`}
                  >
                    <span className="ff-result-bars-label">
                      {surfaceName(surfaces, row.surfaceId)}
                      {row.pushStrength
                        ? ` (${PUSH_LABELS[row.pushStrength]})`
                        : ''}
                      {row.massLevel ? ` (${MASS_LABELS[row.massLevel]})` : ''}
                    </span>
                    <div className="ff-result-bar">
                      <div
                        className="ff-result-bar-fill"
                        style={{ width: `${Math.min(100, row.distanceCm)}%` }}
                      />
                    </div>
                    <span className="ff-result-bars-cm">
                      {row.distanceCm}cm
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <p>
            {forceMode
              ? '밀기 힘 버튼을 눌러 실행하면 거리와 멈춤 구역이 나타납니다.'
              : massMode
                ? '질량 버튼을 눌러 실행하면 거리와 멈춤 구역이 나타납니다.'
                : '표면을 고른 뒤 실행하면 거리와 멈춤 구역이 여기에 나타납니다.'}
          </p>
        )}
      </div>
    </div>
  )
}
