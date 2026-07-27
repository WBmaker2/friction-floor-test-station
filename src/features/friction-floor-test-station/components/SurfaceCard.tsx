import type { SurfaceCard as SurfaceCardData } from '../../../data/types'

type SurfaceCardProps = {
  surface: SurfaceCardData
  selected?: boolean
  selectable?: boolean
  onSelect?: (surfaceId: string) => void
}

export function SurfaceCard({
  surface,
  selected = false,
  selectable = false,
  onSelect,
}: SurfaceCardProps) {
  const patternClass = `ff-surface-pattern ff-surface-pattern--${surface.visualPattern}`
  const label = `${surface.name}. ${surface.description}`

  if (!selectable) {
    return (
      <article
        className={`ff-surface-card${selected ? ' is-selected' : ''}`}
        aria-label={label}
      >
        <div
          className={patternClass}
          aria-hidden="true"
          title={surface.visualPattern}
        />
        <h3 className="ff-surface-card-name">{surface.name}</h3>
        <p className="ff-surface-card-desc">{surface.description}</p>
      </article>
    )
  }

  return (
    <button
      type="button"
      className={`ff-surface-card ff-surface-card-btn${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      aria-label={label}
      onClick={() => onSelect?.(surface.id)}
    >
      <div
        className={patternClass}
        aria-hidden="true"
        title={surface.visualPattern}
      />
      <span className="ff-surface-card-name">{surface.name}</span>
      <span className="ff-surface-card-desc">{surface.description}</span>
    </button>
  )
}
