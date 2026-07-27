import { useState } from 'react'
import type { SurfaceCard as SurfaceCardData } from '../../../data/types'
import type { Prediction } from '../useFrictionExperiment'

const DISTANCE_BANDS = [
  { id: 'far', label: '멀리' },
  { id: 'mid', label: '중간' },
  { id: 'short', label: '짧게' },
] as const

const STOP_ZONES = [1, 2, 3, 4, 5] as const

const MASS_PREDICT_TARGETS = [
  { id: 'light', label: '가벼움', description: '가벼운 물체 · 같은 플라스틱 · 같은 밀기 힘' },
  { id: 'medium', label: '보통 질량', description: '보통 질량 물체 · 같은 플라스틱 · 같은 밀기 힘' },
] as const

type PredictTarget = {
  id: string
  label: string
  description: string
}

type PredictionPanelProps = {
  surfaces: SurfaceCardData[]
  predictions: Record<string, Prediction>
  onSetPrediction: (surfaceId: string, prediction: Prediction) => void
  onSubmit: () => void
  onBack?: () => void
  missionId?: number
}

export function PredictionPanel({
  surfaces,
  predictions,
  onSetPrediction,
  onSubmit,
  onBack,
  missionId = 1,
}: PredictionPanelProps) {
  const mission4 = missionId === 4
  const targets: PredictTarget[] = mission4
    ? MASS_PREDICT_TARGETS.map((m) => ({ ...m }))
    : surfaces.map((s) => ({
        id: s.id,
        label: s.name,
        description: s.description,
      }))

  const [drafts, setDrafts] = useState<
    Record<string, { distanceBand: string; stopZone: number | null }>
  >(() => {
    const initial: Record<
      string,
      { distanceBand: string; stopZone: number | null }
    > = {}
    for (const target of targets) {
      const existing = predictions[target.id]
      initial[target.id] = {
        distanceBand: existing?.distanceBand ?? '',
        stopZone: existing?.stopZone ?? null,
      }
    }
    return initial
  })
  const [error, setError] = useState<string | null>(null)

  function updateDraft(
    targetId: string,
    patch: Partial<{ distanceBand: string; stopZone: number | null }>,
  ) {
    setDrafts((prev) => ({
      ...prev,
      [targetId]: { ...prev[targetId], ...patch },
    }))
    setError(null)
  }

  function handleSubmit() {
    for (const target of targets) {
      const draft = drafts[target.id]
      if (!draft?.distanceBand) {
        setError(
          mission4
            ? '가벼움·보통 질량 각각에 대해 예상 거리(멀리/중간/짧게)를 골라 주세요.'
            : '모든 표면에 대해 예상 거리(멀리/중간/짧게)를 골라 주세요.',
        )
        return
      }
      if (draft.stopZone === null) {
        setError(
          mission4
            ? '가벼움·보통 질량 각각에 대해 예상 멈춤 구역(1~5)을 골라 주세요.'
            : '모든 표면에 대해 예상 멈춤 구역(1~5)을 골라 주세요.',
        )
        return
      }
      onSetPrediction(target.id, {
        distanceBand: draft.distanceBand,
        stopZone: draft.stopZone,
      })
    }
    onSubmit()
  }

  return (
    <section className="ff-predict" aria-labelledby="ff-predict-title">
      <p className="ff-eyebrow">미션 {missionId} · 예측</p>
      <h1 id="ff-predict-title">
        {mission4 ? '질량별 결과 예측' : '표면별 결과 예측'}
      </h1>
      <p className="ff-note">
        {mission4
          ? '같은 표면(플라스틱)·같은 밀기 힘에서 질량만 바꿉니다. 가벼움과 보통 질량일 때 얼마나 멀리 갈지 각각 예상해 보세요.'
          : '같은 물체·같은 밀기 힘에서 표면만 바꿉니다. 각 표면에서 얼마나 멀리 갈지 예상해 보세요.'}
      </p>

      <ul className="ff-predict-list">
        {targets.map((target) => {
          const draft = drafts[target.id] ?? {
            distanceBand: '',
            stopZone: null,
          }
          return (
            <li key={target.id} className="ff-predict-item">
              <h2 className="ff-predict-surface">{target.label}</h2>
              <p className="ff-note">{target.description}</p>

              <fieldset className="ff-dir-fieldset">
                <legend>예상 이동 거리</legend>
                <div className="ff-dir-choices">
                  {DISTANCE_BANDS.map((band) => (
                    <button
                      key={band.id}
                      type="button"
                      className={`ff-btn${draft.distanceBand === band.id ? ' is-active' : ''}`}
                      aria-pressed={draft.distanceBand === band.id}
                      onClick={() =>
                        updateDraft(target.id, { distanceBand: band.id })
                      }
                    >
                      {band.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="ff-dir-fieldset">
                <legend>예상 멈춤 구역</legend>
                <div className="ff-dir-choices">
                  {STOP_ZONES.map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      className={`ff-btn${draft.stopZone === zone ? ' is-active' : ''}`}
                      aria-pressed={draft.stopZone === zone}
                      onClick={() =>
                        updateDraft(target.id, { stopZone: zone })
                      }
                    >
                      {zone}
                    </button>
                  ))}
                </div>
              </fieldset>
            </li>
          )
        })}
      </ul>

      {error ? (
        <p className="ff-feedback" role="status">
          {error}
        </p>
      ) : null}

      <div className="ff-actions">
        {onBack ? (
          <button type="button" className="ff-btn" onClick={onBack}>
            조건으로
          </button>
        ) : null}
        <button
          type="button"
          className="ff-btn ff-btn-primary"
          onClick={handleSubmit}
        >
          시험대로
        </button>
      </div>
    </section>
  )
}
