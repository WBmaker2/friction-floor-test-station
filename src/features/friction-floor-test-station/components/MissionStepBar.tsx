import type { Screen } from '../../../data/types'

export type StepDef = {
  id: Screen | 'done'
  label: string
}

type MissionStepBarProps = {
  steps: StepDef[]
  current: Screen
}

export function MissionStepBar({ steps, current }: MissionStepBarProps) {
  if (steps.length === 0) return null

  const currentIndex = steps.findIndex((s) => s.id === current)

  return (
    <nav className="ff-step-bar" aria-label="미션 진행 단계">
      <ol className="ff-step-list">
        {steps.map((step, index) => {
          let state: 'done' | 'current' | 'todo' = 'todo'
          if (currentIndex < 0) {
            state = 'todo'
          } else if (index < currentIndex) {
            state = 'done'
          } else if (index === currentIndex) {
            state = 'current'
          }
          return (
            <li
              key={step.id}
              className={`ff-step ff-step--${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="ff-step-num" aria-hidden="true">
                {state === 'done' ? '✓' : index + 1}
              </span>
              <span className="ff-step-label">{step.label}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** 미션별 스텝 정의 */
export function stepsForMission(missionId: number | null): StepDef[] {
  if (missionId === null) return []
  switch (missionId) {
    case 0:
      return [
        { id: 'condition', label: '조건' },
        { id: 'direction', label: '방향' },
      ]
    case 1:
    case 4:
      return [
        { id: 'condition', label: '조건' },
        { id: 'predict', label: '예측' },
        { id: 'track', label: '시험' },
        { id: 'record', label: '기록' },
      ]
    case 2:
      return [
        { id: 'condition', label: '조건' },
        { id: 'track', label: '시험' },
        { id: 'record', label: '기록' },
      ]
    case 3:
      return [
        { id: 'condition', label: '조건' },
        { id: 'design-critique', label: '설계' },
        { id: 'track', label: '시험' },
        { id: 'record', label: '기록' },
      ]
    case 5:
      return [{ id: 'report', label: '보고서' }]
    default:
      return []
  }
}
