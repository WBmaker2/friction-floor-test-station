import type { Screen } from '../../../data/types'
import type { StepDef } from './missionSteps'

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
