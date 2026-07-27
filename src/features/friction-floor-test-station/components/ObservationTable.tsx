import { useState } from 'react'
import { FEEDBACK_RULES } from '../../../data/feedbackRules'
import { VIRTUAL_SCOPE_PHRASE } from '../../../data/trialResults'
import type { SurfaceCard as SurfaceCardData, TrialResult } from '../../../data/types'

type ComparisonChoice = {
  id: string
  label: string
  kind: 'evidence' | 'roughness' | 'name-only' | 'wrong'
}

const MISSION1_CHOICES: ComparisonChoice[] = [
  {
    id: 'distance-stop',
    label:
      '이동 거리와 멈춤 구역을 보면, 플라스틱은 더 멀리·고무는 더 짧게 멈췄어요.',
    kind: 'evidence',
  },
  {
    id: 'roughness',
    label: '거친 느낌이 나는 표면이라서 무조건 짧게 멈췄을 거예요.',
    kind: 'roughness',
  },
  {
    id: 'name-only',
    label: '표면 이름만 보면 결과를 알 수 있어요.',
    kind: 'name-only',
  },
]

const MISSION2_CATEGORIES = [
  { id: 'farther', label: '더 멀리 이동' },
  { id: 'middle', label: '중간 정도 이동' },
  { id: 'sooner', label: '더 빨리 멈춤' },
  { id: 'similar', label: '비슷함' },
] as const

type CategoryId = (typeof MISSION2_CATEGORIES)[number]['id']

const MISSION2_EVIDENCE: ComparisonChoice[] = [
  {
    id: 'distance-stop',
    label: '이동 거리(cm)와 멈춤 구역 숫자를 근거로 분류했어요.',
    kind: 'evidence',
  },
  {
    id: 'roughness',
    label: '거친 느낌이 나는 천이라서 무조건 가장 짧게 멈췄을 거예요.',
    kind: 'roughness',
  },
  {
    id: 'name-only',
    label: '표면 이름만 보면 누가 더 멀리 갔는지 알 수 있어요.',
    kind: 'name-only',
  },
]

const MISSION3_CHOICES: ComparisonChoice[] = [
  {
    id: 'control-reason',
    label:
      '표면을 비교할 때 밀기 힘까지 바뀌면, 무엇이 결과를 바꿨는지 알기 어려워요.',
    kind: 'evidence',
  },
  {
    id: 'stronger-better',
    label: '세게 밀수록 항상 좋은 실험이에요.',
    kind: 'wrong',
  },
  {
    id: 'force-irrelevant',
    label: '밀기 힘은 결과에 영향이 없어서 마음대로 바꿔도 됩니다.',
    kind: 'wrong',
  },
]

const MISSION4_CHOICES: ComparisonChoice[] = [
  {
    id: 'mass-conclusion',
    label: '이번 미션에서는 표면이 아니라 물체 질량을 바꿨다',
    kind: 'evidence',
  },
  {
    id: 'surface-again',
    label: '이번에도 표면만 바꿔서 마찰을 비교했다',
    kind: 'wrong',
  },
  {
    id: 'push-changed',
    label: '밀기 힘을 바꿔서 결과를 비교했다',
    kind: 'wrong',
  },
]

const PUSH_LABELS: Record<string, string> = {
  weak: '약하게',
  medium: '보통',
  strong: '세게',
}

const MASS_LABELS: Record<string, string> = {
  light: '가벼움',
  medium: '보통 질량',
}

const REQUIRED_SURFACES = ['plastic', 'wood', 'rubber', 'fabric'] as const

type ObservationTableProps = {
  surfaces: SurfaceCardData[]
  sessionResults: TrialResult[]
  missionId: number
  onComplete: () => void
  onBack?: () => void
}

function nameFor(
  surfaces: SurfaceCardData[],
  surfaceId: string,
): string {
  return surfaces.find((s) => s.id === surfaceId)?.name ?? surfaceId
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  const sortedA = [...a].sort()
  const sortedB = [...b].sort()
  return sortedA.every((id, i) => id === sortedB[i])
}

function emptyAssignments(): Record<CategoryId, string[]> {
  return { farther: [], middle: [], sooner: [], similar: [] }
}

function rowLabel(
  surfaces: SurfaceCardData[],
  row: TrialResult,
): string {
  const base = nameFor(surfaces, row.surfaceId)
  if (row.pushStrength) {
    return `${base} · ${PUSH_LABELS[row.pushStrength] ?? row.pushStrength}`
  }
  if (row.massLevel) {
    return `${base} · ${MASS_LABELS[row.massLevel] ?? row.massLevel}`
  }
  return base
}

export function ObservationTable({
  surfaces,
  sessionResults,
  missionId,
  onComplete,
  onBack,
}: ObservationTableProps) {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null)
  const [assignments, setAssignments] =
    useState<Record<CategoryId, string[]>>(emptyAssignments)
  const [feedback, setFeedback] = useState<string | null>(null)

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
    const shortOrSimilar =
      sameSet(assignments.similar, ['rubber', 'fabric']) ||
      sameSet(assignments.sooner, ['rubber', 'fabric'])

    if (!allPlaced || !fartherOk || !middleOk || !shortOrSimilar) {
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
        {VIRTUAL_SCOPE_PHRASE} 시험 결과의 이동 거리와 멈춤 구역을 표로
        정리했습니다.
      </p>

      <div className="ff-table-wrap">
        <table className="ff-obs-table">
          <caption className="ff-visually-hidden">시험 결과</caption>
          <thead>
            <tr>
              <th scope="col">조건</th>
              <th scope="col">이동 거리 (cm)</th>
              <th scope="col">멈춤 구역</th>
            </tr>
          </thead>
          <tbody>
            {sessionResults.map((row) => (
              <tr
                key={`${row.surfaceId}-${row.pushStrength ?? ''}-${row.massLevel ?? ''}-${row.distanceCm}`}
              >
                <td>{rowLabel(surfaces, row)}</td>
                <td>{row.distanceCm}</td>
                <td>{row.stopZone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
            &lsquo;중간&rsquo;, 고무·천은 &lsquo;더 빨리 멈춤&rsquo; 또는
            &lsquo;비슷함&rsquo;에 넣으세요.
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
            className="ff-btn ff-btn-primary"
            onClick={handleCheck}
          >
            확인하기
          </button>
        ) : (
          <button
            type="button"
            className="ff-btn ff-btn-primary"
            onClick={onComplete}
          >
            미션 완료
          </button>
        )}
      </div>
    </section>
  )
}

function ChoiceBlock({
  title,
  note,
  choices,
  selectedChoice,
  onSelect,
  feedback,
}: {
  title: string
  note: string
  choices: ComparisonChoice[]
  selectedChoice: string | null
  onSelect: (id: string) => void
  feedback: string | null
}) {
  return (
    <div className="ff-compare">
      <h2 className="ff-compare-title">{title}</h2>
      {note ? <p className="ff-note">{note}</p> : null}
      <ul className="ff-compare-list">
        {choices.map((choice) => (
          <li key={choice.id}>
            <button
              type="button"
              className={`ff-compare-card${selectedChoice === choice.id ? ' is-active' : ''}`}
              aria-pressed={selectedChoice === choice.id}
              onClick={() => onSelect(choice.id)}
            >
              {choice.label}
            </button>
          </li>
        ))}
      </ul>
      {feedback ? (
        <p className="ff-feedback" role="status">
          {feedback}
        </p>
      ) : null}
    </div>
  )
}
