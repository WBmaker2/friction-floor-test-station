import { useMemo, type CSSProperties } from 'react'
import { VIRTUAL_SCOPE_PHRASE } from '../../../data/trialResults'
import type {
  PushCondition,
  SurfaceCard as SurfaceCardData,
  TrialQuery,
  TrialResult,
} from '../../../data/types'
import { trialAriaLabel } from '../../../lib/accessibilityLabels'
import {
  getPredictionFeedback,
  type PredictionSnapshot,
} from '../../../lib/predictionFeedback'
import { SurfaceCard } from './SurfaceCard'

const PUSH_LEVELS: PushCondition['pushStrength'][] = ['weak', 'medium', 'strong']
const MASS_LEVELS: PushCondition['massLevel'][] = ['light', 'medium']

const PUSH_LABELS: Record<string, string> = {
  weak: '약하게',
  medium: '보통',
  strong: '세게',
}

const MASS_LABELS: Record<string, string> = {
  light: '가벼움',
  medium: '보통 질량',
}

type TestTrackProps = {
  surfaces: SurfaceCardData[]
  selectedSurfaceId: string | null
  sessionResults: TrialResult[]
  predictions?: Record<string, PredictionSnapshot>
  running: boolean
  missionId?: number
  onSelectSurface: (surfaceId: string) => void
  onRunTrial: (query: TrialQuery) => void
  onNext: () => void
  onBack?: () => void
  backLabel?: string
}

function surfaceName(
  surfaces: SurfaceCardData[],
  surfaceId: string,
): string {
  return surfaces.find((s) => s.id === surfaceId)?.name ?? surfaceId
}

export function TestTrack({
  surfaces,
  selectedSurfaceId,
  sessionResults,
  predictions,
  running,
  missionId = 1,
  onSelectSurface,
  onRunTrial,
  onNext,
  onBack,
  backLabel = '이전',
}: TestTrackProps) {
  const forceMode = missionId === 3
  const massMode = missionId === 4
  const fixedSurfaceId = forceMode
    ? 'wood'
    : massMode
      ? 'plastic'
      : selectedSurfaceId

  const testedIds = useMemo(
    () => new Set(sessionResults.map((r) => r.surfaceId)),
    [sessionResults],
  )
  const testedPush = useMemo(
    () =>
      new Set(
        sessionResults
          .map((r) => r.pushStrength)
          .filter((p): p is NonNullable<typeof p> => Boolean(p)),
      ),
    [sessionResults],
  )
  const testedMass = useMemo(
    () =>
      new Set(
        sessionResults
          .map((r) => r.massLevel)
          .filter((m): m is NonNullable<typeof m> => Boolean(m)),
      ),
    [sessionResults],
  )

  const pending = surfaces.filter((s) => !testedIds.has(s.id))
  const allDone = forceMode
    ? PUSH_LEVELS.every((p) => testedPush.has(p))
    : massMode
      ? MASS_LEVELS.every((m) => testedMass.has(m))
      : pending.length === 0 && surfaces.length > 0

  const surfaceCountLabel =
    surfaces.length === 4 ? '네' : surfaces.length === 3 ? '세' : `${surfaces.length}`

  const selected =
    surfaces.find((s) => s.id === (fixedSurfaceId ?? selectedSurfaceId)) ?? null
  const selectedAlreadyRun =
    !forceMode &&
    !massMode &&
    selectedSurfaceId !== null &&
    testedIds.has(selectedSurfaceId)

  const displayResult =
    sessionResults.length > 0
      ? sessionResults[sessionResults.length - 1]
      : null

  const displaySurface = displayResult
    ? surfaces.find((s) => s.id === displayResult.surfaceId) ?? null
    : selected

  const predictionKey = displayResult
    ? displayResult.massLevel ?? displayResult.surfaceId
    : null
  const displayPredictionFeedback = displayResult
    ? getPredictionFeedback(
        predictionKey && predictions ? predictions[predictionKey] : undefined,
        displayResult,
      )
    : null

  const patternClass = displaySurface
    ? `ff-surface-pattern ff-surface-pattern--${displaySurface.visualPattern}`
    : 'ff-surface-pattern'

  const objectProgress = displayResult
    ? Math.min(90, Math.max(12, displayResult.distanceCm))
    : 8

  const aria =
    displayResult && displaySurface
      ? trialAriaLabel({
          name: displaySurface.name,
          distanceCm: displayResult.distanceCm,
          stopZone: displayResult.stopZone,
        })
      : '시험대. 아직 실행하지 않았습니다.'

  function handleRun() {
    if (!selectedSurfaceId || running || selectedAlreadyRun) return
    onRunTrial({ surfaceId: selectedSurfaceId })
  }

  function handlePush(pushStrength: PushCondition['pushStrength']) {
    if (running || testedPush.has(pushStrength)) return
    onRunTrial({ surfaceId: 'wood', pushStrength })
  }

  function handleMass(massLevel: PushCondition['massLevel']) {
    if (running || testedMass.has(massLevel)) return
    onRunTrial({ surfaceId: 'plastic', massLevel })
  }

  let statusText = '시험할 표면을 골라 주세요.'
  if (running) {
    statusText = '실행 중… 물체가 움직이는 동안 마찰 방향을 확인하세요.'
  } else if (allDone) {
    statusText = '모든 시험을 마쳤습니다. 기록판으로 이동하세요.'
  } else if (forceMode) {
    const left = PUSH_LEVELS.filter((p) => !testedPush.has(p))
      .map((p) => PUSH_LABELS[p])
      .join(', ')
    statusText = `같은 나무판에서 밀기 힘을 바꿔 실행하세요. 남은 힘: ${left}`
  } else if (massMode) {
    const left = MASS_LEVELS.filter((m) => !testedMass.has(m))
      .map((m) => MASS_LABELS[m])
      .join(', ')
    statusText = `같은 플라스틱에서 질량만 바꿔 실행하세요. 남은 질량: ${left}`
  } else if (selectedAlreadyRun) {
    statusText = '이 표면은 이미 실행했습니다. 다른 표면을 고르세요.'
  } else if (selected) {
    statusText = `${selected.name}에서 실행할 준비가 되었습니다.`
  }

  return (
    <section className="ff-track" aria-labelledby="ff-track-title">
      <p className="ff-eyebrow">미션 {missionId} · 시험대</p>
      <h1 id="ff-track-title">가상 시험 실행</h1>
      <p className="ff-note">
        {VIRTUAL_SCOPE_PHRASE}{' '}
        {forceMode
          ? '같은 표면(나무판)에서 밀기 힘만 바꿔 세 번 실행하세요.'
          : massMode
            ? '같은 표면(플라스틱)·같은 밀기 힘에서 질량만 바꿔 두 번 실행하세요.'
            : '표면을 하나씩 실행하세요.'}
      </p>

      <div className="ff-track-pending" aria-live="polite">
        {forceMode
          ? allDone
            ? '약하게·보통·세게 시험을 모두 마쳤습니다.'
            : `남은 힘: ${PUSH_LEVELS.filter((p) => !testedPush.has(p))
                .map((p) => PUSH_LABELS[p])
                .join(', ')}`
          : massMode
            ? allDone
              ? '가벼움·보통 질량 시험을 모두 마쳤습니다.'
              : `남은 질량: ${MASS_LEVELS.filter((m) => !testedMass.has(m))
                  .map((m) => MASS_LABELS[m])
                  .join(', ')}`
            : allDone
              ? `${surfaceCountLabel} 표면 시험을 모두 마쳤습니다.`
              : `남은 표면: ${pending.map((s) => s.name).join(', ')}`}
      </div>

      <div className="ff-surface-grid" role="group" aria-label="시험할 표면">
        {surfaces.map((surface) => {
          const done =
            forceMode || massMode
              ? allDone
              : testedIds.has(surface.id)
          return (
            <div key={surface.id} className="ff-track-surface-wrap">
              <SurfaceCard
                surface={surface}
                selectable={!forceMode && !massMode && !done}
                selected={
                  forceMode || massMode
                    ? surface.id === fixedSurfaceId
                    : selectedSurfaceId === surface.id
                }
                onSelect={onSelectSurface}
              />
              {done ? (
                <span className="ff-track-done-badge">완료</span>
              ) : null}
            </div>
          )
        })}
      </div>

      {forceMode ? (
        <div className="ff-dir-choices" role="group" aria-label="밀기 힘">
          {PUSH_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={`ff-btn${testedPush.has(level) ? ' is-active' : ''}`}
              disabled={running || testedPush.has(level)}
              onClick={() => handlePush(level)}
            >
              {PUSH_LABELS[level]}
              {testedPush.has(level) ? ' · 완료' : ''}
            </button>
          ))}
        </div>
      ) : null}

      {massMode ? (
        <div className="ff-dir-choices" role="group" aria-label="질량">
          {MASS_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={`ff-btn${testedMass.has(level) ? ' is-active' : ''}`}
              disabled={running || testedMass.has(level)}
              onClick={() => handleMass(level)}
            >
              {MASS_LABELS[level]}
              {testedMass.has(level) ? ' · 완료' : ''}
            </button>
          ))}
        </div>
      ) : null}

      <div
        className={`ff-test-stage${running ? ' is-running' : ''}${displayResult && !running ? ' is-stopped' : ''}`}
        style={
          {
            ['--ff-trial-end']: `${objectProgress}%`,
          } as CSSProperties
        }
        aria-label={aria}
      >
        <div
          className={`ff-test-bed ${patternClass}`}
          aria-hidden="true"
          title={displaySurface ? `${displaySurface.name} 표면` : undefined}
        />
        <div className="ff-test-lane" aria-hidden="true">
          <div className="ff-zone-ruler">
            {[1, 2, 3, 4, 5].map((z) => (
              <span key={z} className="ff-zone-tick">
                {z}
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
              {displayPredictionFeedback ? (
                <p
                  className={`ff-prediction-feedback${displayPredictionFeedback.matched ? ' is-match' : ' is-different'}`}
                >
                  <strong>
                    {displayPredictionFeedback.matched
                      ? '예측 확인'
                      : '예측 돌아보기'}
                  </strong>{' '}
                  {displayPredictionFeedback.message}
                </p>
              ) : null}
              {sessionResults.length > 1 ? (
                <ul className="ff-result-bars" aria-label="지금까지 결과 비교">
                  {sessionResults.map((row) => (
                    <li key={`${row.surfaceId}-${row.pushStrength ?? ''}-${row.massLevel ?? ''}`}>
                      <span className="ff-result-bars-label">
                        {surfaceName(surfaces, row.surfaceId)}
                        {row.pushStrength
                          ? ` (${PUSH_LABELS[row.pushStrength]})`
                          : ''}
                        {row.massLevel
                          ? ` (${MASS_LABELS[row.massLevel]})`
                          : ''}
                      </span>
                      <div className="ff-result-bar">
                        <div
                          className="ff-result-bar-fill"
                          style={{
                            width: `${Math.min(100, row.distanceCm)}%`,
                          }}
                        />
                      </div>
                      <span className="ff-result-bars-cm">{row.distanceCm}cm</span>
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

      <p className="ff-track-status" aria-live="polite">
        {statusText}
      </p>

      <div className="ff-actions">
        {onBack ? (
          <button type="button" className="ff-btn" onClick={onBack}>
            {backLabel}
          </button>
        ) : null}
        {!forceMode && !massMode && !allDone ? (
          <button
            type="button"
            className="ff-btn ff-btn-primary gi-pulse"
            onClick={handleRun}
            disabled={!selectedSurfaceId || running || selectedAlreadyRun}
          >
            {running ? '실행 중…' : '실행'}
          </button>
        ) : null}
        {allDone && !running ? (
          <button
            type="button"
            className="ff-btn ff-btn-primary gi-pulse"
            onClick={onNext}
          >
            기록판으로
          </button>
        ) : null}
      </div>
    </section>
  )
}
