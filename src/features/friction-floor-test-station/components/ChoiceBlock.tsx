import type { ComparisonChoice } from './observationContent'

type ChoiceBlockProps = {
  title: string
  note: string
  choices: ComparisonChoice[]
  selectedChoice: string | null
  onSelect: (id: string) => void
  feedback: string | null
}

export function ChoiceBlock({
  title,
  note,
  choices,
  selectedChoice,
  onSelect,
  feedback,
}: ChoiceBlockProps) {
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
        <p className="ff-feedback" aria-live="polite">
          {feedback}
        </p>
      ) : null}
    </div>
  )
}
