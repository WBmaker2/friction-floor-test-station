import { useState } from 'react'
import { FEEDBACK_RULES } from '../../../data/feedbackRules'
import { VIRTUAL_SCOPE_PHRASE } from '../../../data/trialResults'
import type { SurfaceCard as SurfaceCardData, TrialResult } from '../../../data/types'
import {
  getObservationRecordState,
  type ObservationDraft,
} from '../../../lib/observationRecord'
import { ChoiceBlock } from './ChoiceBlock'
import {
  MISSION1_CHOICES,
  MISSION2_CATEGORIES,
  MISSION2_EVIDENCE,
  MISSION3_CHOICES,
  MISSION4_CHOICES,
  REQUIRED_SURFACES,
  emptyAssignments,
  observationKey,
  rowLabel,
  sameSet,
  type CategoryId,
} from './observationContent'

type ObservationTableProps = {
  surfaces: SurfaceCardData[]
  sessionResults: TrialResult[]
  missionId: number
  onComplete: () => void
  onBack?: () => void
  observationDrafts: Record<string, ObservationDraft>
  onSetObservation: (
    key: string,
    field: keyof ObservationDraft,
    value: string,
  ) => void
}

export function ObservationTable({
  surfaces,
  sessionResults,
  missionId,
  onComplete,
  onBack,
  observationDrafts,
  onSetObservation,
}: ObservationTableProps) {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null)
  const [assignments, setAssignments] =
    useState<Record<CategoryId, string[]>>(emptyAssignments)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [recordFeedback, setRecordFeedback] = useState<string | null>(null)

  const recordRows = sessionResults.map((row, index) => ({
    key: observationKey(row, index),
    distanceCm: row.distanceCm,
    stopZone: row.stopZone,
    row,
  }))

  function setObservation(
    key: string,
    field: keyof ObservationDraft,
    value: string,
  ) {
    onSetObservation(key, field, value)
    setRecordFeedback(null)
  }

  function validateObservation(): boolean {
    const state = getObservationRecordState(recordRows, observationDrafts)
    if (state === 'incomplete') {
      setRecordFeedback('각 조건의 이동 거리와 멈춤 구역을 모두 기록해 주세요.')
      const firstIncomplete = recordRows.find((row) => {
        const draft = observationDrafts[row.key]
        return !draft?.distanceCm.trim() || !draft.stopZone.trim()
      })
      if (firstIncomplete) {
        const draft = observationDrafts[firstIncomplete.key]
        const field = draft?.distanceCm.trim() ? 'zone' : 'distance'
        document.getElementById(`${firstIncomplete.key}-${field}`)?.focus()
      }
      return false
    }
    if (state === 'mismatch') {
      setRecordFeedback(
        '시험대에서 본 값과 달라요. 관찰값을 다시 확인해 주세요.',
      )
      const firstMismatch = recordRows.find((row) => {
        const draft = observationDrafts[row.key]
        return (
          Number(draft?.distanceCm) !== row.distanceCm ||
          Number(draft?.stopZone) !== row.stopZone
        )
      })
      if (firstMismatch) {
        const draft = observationDrafts[firstMismatch.key]
        const field =
          Number(draft?.distanceCm) === firstMismatch.distanceCm
            ? 'zone'
            : 'distance'
        document.getElementById(`${firstMismatch.key}-${field}`)?.focus()
      }
      return false
    }
    setRecordFeedback(null)
    return true
  }

  function toggleAssignment(category: CategoryId, surfaceId: string) {
    setAssignments((prev) => {
      const has = prev[category].includes(surfaceId)
      if (has) {
        return {
          ...prev,
          [category]: prev[category].filter((id) => id !== surfaceId),
        }
      }
      const next: Record<CategoryId, string[]> = { ...prev }
      for (const cat of MISSION2_CATEGORIES) {
        next[cat.id] = prev[cat.id].filter((id) => id !== surfaceId)
      }
      next[category] = [...next[category], surfaceId]
      return next
    })
    setFeedback(null)
  }

  function handleMission1Check() {
    if (!selectedChoice) {
      setFeedback('비교 답을 하나 골라 주세요.')
      return
    }
    const choice = MISSION1_CHOICES.find((c) => c.id === selectedChoice)
    if (!choice) return
    if (choice.kind === 'evidence') {
      setFeedback(null)
      onComplete()
      return
    }
    if (choice.kind === 'name-only') {
      setFeedback(FEEDBACK_RULES['name-only'])
      return
    }
    setFeedback(FEEDBACK_RULES['roughness-assumption'])
  }

  function handleMission2Check() {
    if (!selectedChoice) {
      setFeedback('분류 근거를 하나 골라 주세요.')
      return
    }
    const choice = MISSION2_EVIDENCE.find((c) => c.id === selectedChoice)
    if (!choice) return
    if (choice.kind === 'name-only') {
      setFeedback(FEEDBACK_RULES['name-only'])
      return
    }
    if (choice.kind === 'roughness') {
      setFeedback(FEEDBACK_RULES['roughness-assumption'])
      return
    }

    const placed = new Set(
      MISSION2_CATEGORIES.flatMap((cat) => assignments[cat.id]),
    )
    const allPlaced = REQUIRED_SURFACES.every((id) => placed.has(id))
    const fartherOk = sameSet(assignments.farther, ['plastic'])
    const middleOk = sameSet(assignments.middle, ['wood'])
    const soonerOk = sameSet(assignments.sooner, ['rubber', 'fabric'])

    if (!allPlaced || !fartherOk || !middleOk || !soonerOk) {
      setFeedback(FEEDBACK_RULES['distance-only'])
      return
    }
    setFeedback(null)
    onComplete()
  }

  function handleMission3Check() {
    if (!selectedChoice) {
      setFeedback('답을 하나 골라 주세요.')
      return
    }
    const choice = MISSION3_CHOICES.find((c) => c.id === selectedChoice)
    if (!choice) return
    if (choice.kind === 'evidence') {
      setFeedback(null)
      onComplete()
      return
    }
    setFeedback(FEEDBACK_RULES['two-variables'])
  }

  function handleMission4Check() {
    if (!selectedChoice) {
      setFeedback('결론 카드를 골라 주세요.')
      return
    }
    const choice = MISSION4_CHOICES.find((c) => c.id === selectedChoice)
    if (!choice) return
    if (choice.id === 'mass-conclusion' && choice.kind === 'evidence') {
      setFeedback(null)
      onComplete()
      return
    }
    setFeedback(
      '이번 미션의 결론은 “표면이 아니라 물체 질량을 바꿨다”입니다.',
    )
  }

  function handleCheck() {
    if (!validateObservation()) return
    if (missionId === 1) handleMission1Check()
    else if (missionId === 2) handleMission2Check()
    else if (missionId === 3) handleMission3Check()
    else if (missionId === 4) handleMission4Check()
    else onComplete()
  }

  const showConfirm =
    missionId === 1 ||
    missionId === 2 ||
    missionId === 3 ||
    missionId === 4

  return (
    <section className="ff-record" aria-labelledby="ff-record-title">
      <p className="ff-eyebrow">미션 {missionId} · 기록판</p>
      <h1 id="ff-record-title">관찰 기록</h1>
      <p className="ff-note">
        {VIRTUAL_SCOPE_PHRASE} 시험대에서 기록한 값을 확인하고, 아래 비교 질문에서
        이동 거리와 멈춤 구역을 근거로 답해 보세요.
      </p>

      <div className="ff-table-wrap">
        <table className="ff-obs-table">
          <caption className="ff-visually-hidden">시험 결과 관찰 기록 입력표</caption>
          <thead>
            <tr>
              <th scope="col">조건</th>
              <th scope="col">내 기록 · 이동 거리 (cm)</th>
              <th scope="col">내 기록 · 멈춤 구역</th>
            </tr>
          </thead>
          <tbody>
            {recordRows.map(({ key, row }) => {
              const draft = observationDrafts[key] ?? {
                distanceCm: '',
                stopZone: '',
              }
              const label = rowLabel(surfaces, row)
              return (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  <td>
                    <label
                      className="ff-visually-hidden"
                      htmlFor={`${key}-distance`}
                    >
                      {label} 이동 거리 기록
                    </label>
                    <input
                      id={`${key}-distance`}
                      className="ff-record-input"
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={draft.distanceCm}
                      onChange={(event) =>
                        setObservation(key, 'distanceCm', event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <label
                      className="ff-visually-hidden"
                      htmlFor={`${key}-zone`}
                    >
                      {label} 멈춤 구역 기록
                    </label>
                    <select
                      id={`${key}-zone`}
                      className="ff-record-input"
                      value={draft.stopZone}
                      onChange={(event) =>
                        setObservation(key, 'stopZone', event.target.value)
                      }
                    >
                      <option value="">구역 선택</option>
                      {[1, 2, 3, 4, 5].map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {recordFeedback ? (
        <p className="ff-feedback" aria-live="polite">
          {recordFeedback}
        </p>
      ) : null}

      {missionId === 1 ? (
        <ChoiceBlock
          title="비교 질문"
          note="표면만 바꾸었을 때 결과가 어떻게 달라졌나요? 거리·멈춤 구역을 근거로 고르세요."
          choices={MISSION1_CHOICES}
          selectedChoice={selectedChoice}
          onSelect={(id) => {
            setSelectedChoice(id)
            setFeedback(null)
          }}
          feedback={feedback}
        />
      ) : null}

      {missionId === 2 ? (
        <div className="ff-compare">
          <h2 className="ff-compare-title">결과 분류</h2>
          <p className="ff-note">
            네 표면을 모두 분류하세요. 플라스틱은 &lsquo;더 멀리&rsquo;, 나무판은
            &lsquo;중간&rsquo;, 고무·천은 &lsquo;더 빨리 멈춤&rsquo;에 넣으세요.
            거리와 멈춤 구역 숫자를 보고 골라 주세요.
          </p>
          <ul className="ff-classify-list">
            {MISSION2_CATEGORIES.map((category) => (
              <li key={category.id} className="ff-classify-card">
                <h3 className="ff-classify-label">{category.label}</h3>
                <div
                  className="ff-dir-choices"
                  role="group"
                  aria-label={`${category.label} 표면 선택`}
                >
                  {surfaces.map((surface) => {
                    const active = assignments[category.id].includes(surface.id)
                    return (
                      <button
                        key={surface.id}
                        type="button"
                        className={`ff-btn${active ? ' is-active' : ''}`}
                        aria-pressed={active}
                        onClick={() =>
                          toggleAssignment(category.id, surface.id)
                        }
                      >
                        {surface.name}
                      </button>
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>
          <ChoiceBlock
            title="분류 근거"
            note=""
            choices={MISSION2_EVIDENCE}
            selectedChoice={selectedChoice}
            onSelect={(id) => {
              setSelectedChoice(id)
              setFeedback(null)
            }}
            feedback={feedback}
          />
        </div>
      ) : null}

      {missionId === 3 ? (
        <ChoiceBlock
          title="왜 밀기 힘을 같게 해야 하나요?"
          note="시험 결과를 보고 알맞은 문장을 고르세요."
          choices={MISSION3_CHOICES}
          selectedChoice={selectedChoice}
          onSelect={(id) => {
            setSelectedChoice(id)
            setFeedback(null)
          }}
          feedback={feedback}
        />
      ) : null}

      {missionId === 4 ? (
        <ChoiceBlock
          title="결론 카드"
          note="이번 미션에서 바꾼 변인을 고르세요. 올바른 결론 카드가 있어야 완료할 수 있습니다."
          choices={MISSION4_CHOICES}
          selectedChoice={selectedChoice}
          onSelect={(id) => {
            setSelectedChoice(id)
            setFeedback(null)
          }}
          feedback={feedback}
        />
      ) : null}

      <div className="ff-actions">
        {onBack ? (
          <button type="button" className="ff-btn" onClick={onBack}>
            시험대로
          </button>
        ) : null}
        {showConfirm ? (
          <button
            type="button"
            className="ff-btn ff-btn-primary gi-pulse"
            onClick={handleCheck}
          >
            확인하기
          </button>
        ) : (
          <button
            type="button"
            className="ff-btn ff-btn-primary gi-pulse"
            onClick={onComplete}
          >
            미션 완료
          </button>
        )}
      </div>
    </section>
  )
}
