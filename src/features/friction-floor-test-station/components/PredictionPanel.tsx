import { useState } from 'react'
import type { SurfaceCard as SurfaceCardData } from '../../../data/types'
import type { Prediction } from '../useFrictionExperiment'

const DISTANCE_BANDS = [
  { id: 'far', label: '멀리', hint: '많이 이동할 것 같아요' },
  { id: 'mid', label: '중간', hint: '중간쯤 이동할 것 같아요' },
  { id: 'short', label: '짧게', hint: '금방 멈출 것 같아요' },
] as const

/** 거리 밴드 → 내부용 멈춤 구역(결과 비교용, 학생에게 묻지 않음) */
const BAND_TO_ZONE: Record<string, number> = {
  far: 5,
  mid: 3,
  short: 2,
}

const MASS_PREDICT_TARGETS = [
  {
    id: 'light',
    label: '가벼움',
    description: '가벼운 물체 · 같은 플라스틱 · 같은 밀기 힘',
  },
  {
    id: 'medium',
    label: '보통 질량',
    description: '보통 질량 물체 · 같은 플라스틱 · 같은 밀기 힘',
  },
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

  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const target of targets) {
      initial[target.id] = predictions[target.id]?.distanceBand ?? ''
    }
    return initial
  })
  const [error, setError] = useState<string | null>(null)

  function handleSubmit() {
    for (const target of targets) {
      const band = drafts[target.id]
      if (!band) {
        setError(
          mission4
            ? '가벼움·보통 질량마다 「멀리 / 중간 / 짧게」를 골라 주세요.'
            : '모든 표면에 「멀리 / 중간 / 짧게」를 골라 주세요.',
        )
        return
      }
      onSetPrediction(target.id, {
        distanceBand: band,
        stopZone: BAND_TO_ZONE[band] ?? 3,
      })
    }
    onSubmit()
  }

  return (
    <section className="ff-predict" aria-labelledby="ff-predict-title">
      <p className="ff-eyebrow">미션 {missionId} · 예측</p>
      <h1 id="ff-predict-title">얼마나 멀리 갈까?</h1>
      <p className="ff-note">
        {mission4
          ? '같은 바닥과 같은 힘으로 밀고, 질량만 바꿔요. 각각 어디까지 갈지 골라 보세요.'
          : '물체와 미는 힘은 같게 해요. 바닥만 바꿔요. 각 바닥에서 어디까지 갈지 골라 보세요.'}
      </p>

      <ul className="ff-predict-list">
        {targets.map((target) => {
          const band = drafts[target.id] ?? ''
          return (
            <li key={target.id} className="ff-predict-item">
              <h2 className="ff-predict-surface">{target.label}</h2>
              <p className="ff-note">{target.description}</p>

              <fieldset
                className="ff-dir-fieldset"
                aria-label={`${target.label} 예상 이동`}
              >
                <legend>예상 이동</legend>
                <div className="ff-dir-choices ff-predict-bands">
                  {DISTANCE_BANDS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`ff-btn ff-btn-choice${band === option.id ? ' is-active' : ''}`}
                      aria-pressed={band === option.id}
                      onClick={() => {
                        setDrafts((prev) => ({
                          ...prev,
                          [target.id]: option.id,
                        }))
                        setError(null)
                      }}
                    >
                      <span className="ff-btn-choice-label">{option.label}</span>
                      <span className="ff-btn-choice-hint">{option.hint}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </li>
          )
        })}
      </ul>

      {error ? (
        <p className="ff-feedback" aria-live="polite">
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
          className="ff-btn ff-btn-primary gi-pulse"
          onClick={handleSubmit}
        >
          시험대로
        </button>
      </div>
    </section>
  )
}
