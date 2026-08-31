import { useEffect, useMemo, useRef } from 'react'
import { VIRTUAL_SCOPE_PHRASE } from '../../../data/trialResults'
import type {
  PushCondition,
  SurfaceCard as SurfaceCardData,
  TrialQuery,
  TrialResult,
} from '../../../data/types'
import { trialAriaLabel } from '../../../lib/accessibilityLabels'
import type { ObservationDraft } from '../../../lib/observationRecord'
import {
  getPredictionFeedback,
  type PredictionSnapshot,
} from '../../../lib/predictionFeedback'
import { InlineObservationRecord } from './InlineObservationRecord'
import { observationKey } from './observationContent'
import { ObservationLedger } from './ObservationLedger'
import { SurfaceCard } from './SurfaceCard'
import { TestStage } from './TestStage'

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
  observationDrafts: Record<string, ObservationDraft>
  confirmedObservationKeys: string[]
  onSetObservation: (
    key: string,
    field: keyof ObservationDraft,
    value: string,
  ) => void
  onConfirmObservation: (key: string) => void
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
  observationDrafts,
  confirmedObservationKeys,
  onSetObservation,
  onConfirmObservation,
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
  const nextPush = PUSH_LEVELS.find((level) => !testedPush.has(level))
  const nextMass = MASS_LEVELS.find((level) => !testedMass.has(level))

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

  const latestObservationKey = displayResult
    ? observationKey(displayResult, sessionResults.length - 1)
    : null
  const latestObservationDraft = latestObservationKey
    ? observationDrafts[latestObservationKey]
    : undefined
  const latestObservationConfirmed = latestObservationKey
    ? confirmedObservationKeys.includes(latestObservationKey)
    : false
  const latestDistanceInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!latestObservationKey || running || latestObservationConfirmed) return
    latestDistanceInputRef.current?.focus()
  }, [latestObservationConfirmed, latestObservationKey, running])

  const canRunNextTrial = !displayResult || latestObservationConfirmed
  const allObservationsConfirmed = sessionResults.every((result, index) =>
    confirmedObservationKeys.includes(observationKey(result, index)),
  )
  const trialTotal = forceMode
    ? PUSH_LEVELS.length
    : massMode
      ? MASS_LEVELS.length
      : surfaces.length
  const confirmedCount = sessionResults.filter((result, index) =>
    confirmedObservationKeys.includes(observationKey(result, index)),
  ).length

  const predictionKey = displayResult
    ? displayResult.massLevel ?? displayResult.surfaceId
    : null
  const displayPredictionFeedback = displayResult
    ? getPredictionFeedback(
        predictionKey && predictions ? predictions[predictionKey] : undefined,
        displayResult,
      )
    : null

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
    if (
      !selectedSurfaceId ||
      running ||
      selectedAlreadyRun ||
      !canRunNextTrial
    ) {
      return
    }
    onRunTrial({ surfaceId: selectedSurfaceId })
  }

  function handlePush(pushStrength: PushCondition['pushStrength']) {
    if (running || testedPush.has(pushStrength) || !canRunNextTrial) return
    onRunTrial({ surfaceId: 'wood', pushStrength })
  }

  function handleMass(massLevel: PushCondition['massLevel']) {
    if (running || testedMass.has(massLevel) || !canRunNextTrial) return
    onRunTrial({ surfaceId: 'plastic', massLevel })
  }

  let statusText = '시험할 표면을 골라 주세요.'
  if (running) {
    statusText = '실행 중… 물체가 움직이는 동안 마찰 방향을 확인하세요.'
  } else if (displayResult && !latestObservationConfirmed) {
    statusText = '이번 결과를 기록하면 다음 시험을 진행할 수 있어요.'
  } else if (allDone && allObservationsConfirmed) {
    statusText = '모든 시험을 마쳤습니다. 기록판으로 이동하세요.'
  } else if (allDone) {
    statusText = '모든 시험을 마쳤습니다. 각 결과를 기록해 주세요.'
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

  const latestConditionLabel = displayResult
    ? `${surfaceName(surfaces, displayResult.surfaceId)}${
        displayResult.pushStrength
          ? ` · 힘 ${PUSH_LABELS[displayResult.pushStrength] ?? displayResult.pushStrength}`
          : ''
      }${
        displayResult.massLevel
          ? ` · 질량 ${MASS_LABELS[displayResult.massLevel] ?? displayResult.massLevel}`
          : ''
      }`
    : ''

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
                selectable={
                  !forceMode && !massMode && !done && canRunNextTrial
                }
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
              className={`ff-btn${testedPush.has(level) ? ' is-active' : ''}${!running && nextPush === level ? ' gi-pulse' : ''}`}
              disabled={running || testedPush.has(level) || !canRunNextTrial}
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
              className={`ff-btn${testedMass.has(level) ? ' is-active' : ''}${!running && nextMass === level ? ' gi-pulse' : ''}`}
              disabled={running || testedMass.has(level) || !canRunNextTrial}
              onClick={() => handleMass(level)}
            >
              {MASS_LABELS[level]}
              {testedMass.has(level) ? ' · 완료' : ''}
            </button>
          ))}
        </div>
      ) : null}

      <div className="ff-track-workspace">
        <TestStage
          surfaces={surfaces}
          displayResult={displayResult}
          displaySurface={displaySurface}
          predictionFeedback={displayPredictionFeedback}
          sessionResults={sessionResults}
          running={running}
          forceMode={forceMode}
          massMode={massMode}
          objectProgress={objectProgress}
          aria={aria}
        />
        <div className="ff-track-record-column">
          {displayResult && !running && latestObservationKey ? (
            <InlineObservationRecord
              observationKey={latestObservationKey}
              conditionLabel={latestConditionLabel}
              progressLabel={`기록 ${confirmedCount}/${trialTotal}`}
              draft={latestObservationDraft}
              confirmed={latestObservationConfirmed}
              expectedDistanceCm={displayResult.distanceCm}
              expectedStopZone={displayResult.stopZone}
              distanceInputRef={latestDistanceInputRef}
              onChange={(field, value) =>
                onSetObservation(latestObservationKey, field, value)
              }
              onConfirm={() => onConfirmObservation(latestObservationKey)}
            />
          ) : null}
          {sessionResults.length > 0 ? (
            <ObservationLedger
              surfaces={surfaces}
              results={sessionResults}
              observationDrafts={observationDrafts}
              confirmedObservationKeys={confirmedObservationKeys}
            />
          ) : null}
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
            disabled={
              !selectedSurfaceId ||
              running ||
              selectedAlreadyRun ||
              !canRunNextTrial
            }
          >
            {running ? '실행 중…' : '실행'}
          </button>
        ) : null}
        {allDone && !running ? (
          <button
            type="button"
            className="ff-btn ff-btn-primary gi-pulse"
            onClick={onNext}
            disabled={!allObservationsConfirmed}
          >
            기록판으로
          </button>
        ) : null}
      </div>
    </section>
  )
}
