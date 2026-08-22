import { useState } from 'react'
import { FEEDBACK_RULES } from '../../../data/feedbackRules'
import {
  evaluateVariableControl,
  type VariableControlInput,
} from '../../../lib/variableControl'

type DesignCard = {
  id: string
  title: string
  summary: string
  control: VariableControlInput
}

const DESIGN_CARDS: DesignCard[] = [
  {
    id: 'surface-only',
    title: '표면만 바꾸기',
    summary:
      '같은 물체·같은 밀기 힘·같은 출발점에서 플라스틱과 나무판만 바꿉니다.',
    control: {
      sameObject: true,
      sameMass: true,
      sameStart: true,
      samePush: true,
      flatSlope: true,
      surfaceChanged: true,
    },
  },
  {
    id: 'surface-and-push',
    title: '표면과 힘을 함께 바꾸기',
    summary:
      '나무판에서는 세게, 플라스틱에서는 약하게 밀면서 표면도 함께 바꿉니다.',
    control: {
      sameObject: true,
      sameMass: true,
      sameStart: true,
      samePush: false,
      flatSlope: true,
      surfaceChanged: true,
    },
  },
  {
    id: 'surface-and-mass',
    title: '표면과 질량을 함께 바꾸기',
    summary:
      '가벼운 블록은 플라스틱, 무거운 블록은 나무판에서 시험합니다.',
    control: {
      sameObject: true,
      sameMass: false,
      sameStart: true,
      samePush: true,
      flatSlope: true,
      surfaceChanged: true,
    },
  },
]

type DesignCritiquePanelProps = {
  onPass: () => void
  onBack?: () => void
}

function isWrongTwoVariableDesign(card: DesignCard): boolean {
  const verdict = evaluateVariableControl(card.control)
  return !verdict.ok && card.control.surfaceChanged && !card.control.samePush
}

export function DesignCritiquePanel({
  onPass,
  onBack,
}: DesignCritiquePanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  function handleCheck() {
    if (!selectedId) {
      setFeedback('실험 설계 카드를 하나 골라 주세요.')
      return
    }
    const card = DESIGN_CARDS.find((c) => c.id === selectedId)
    if (!card) return

    // 학생이 찾아야 할 것: 표면+힘을 동시에 바꾼 잘못된 설계
    if (isWrongTwoVariableDesign(card)) {
      setFeedback(null)
      onPass()
      return
    }

    const verdict = evaluateVariableControl(card.control)
    if (verdict.ok) {
      setFeedback(
        '그건 변인을 잘 통제한 설계예요. 잘못된 설계(표면과 힘을 한꺼번에 바꾼 것)를 찾아보세요.',
      )
      return
    }

    setFeedback(FEEDBACK_RULES['two-variables'])
  }

  return (
    <section className="ff-critique" aria-labelledby="ff-critique-title">
      <p className="ff-eyebrow">미션 3 · 설계 비판</p>
      <h1 id="ff-critique-title">잘못된 실험을 찾아보세요</h1>
      <p className="ff-note">
        무엇이 결과를 바꿨는지 알기 어려운 설계를 고르세요. 표면과 밀기 힘을
        한꺼번에 바꾼 카드가 정답입니다.
      </p>

      <ul className="ff-compare-list">
        {DESIGN_CARDS.map((card) => (
          <li key={card.id}>
            <button
              type="button"
              className={`ff-compare-card${selectedId === card.id ? ' is-active' : ''}`}
              aria-pressed={selectedId === card.id}
              onClick={() => {
                setSelectedId(card.id)
                setFeedback(null)
              }}
            >
              <strong className="ff-critique-card-title">{card.title}</strong>
              <span className="ff-critique-card-summary">{card.summary}</span>
            </button>
          </li>
        ))}
      </ul>

      {feedback ? (
        <p className="ff-feedback" aria-live="polite">
          {feedback}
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
          onClick={handleCheck}
        >
          확인하기
        </button>
      </div>
    </section>
  )
}
