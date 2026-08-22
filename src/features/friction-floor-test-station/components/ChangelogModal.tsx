import { useEffect, useRef, type RefObject } from 'react'
import { CHANGELOG } from '../../../data/changelog'

type ChangelogModalProps = {
  open: boolean
  onClose: () => void
  returnFocusRef?: RefObject<HTMLElement | null>
}

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export function ChangelogModal({
  open,
  onClose,
  returnFocusRef,
}: ChangelogModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) returnFocusRef?.current?.focus()
      return
    }

    wasOpenRef.current = true

    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !modalRef.current) return

      const elements = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => !el.hasAttribute('disabled'))
      if (elements.length === 0) return

      const first = elements[0]
      const last = elements[elements.length - 1]

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, returnFocusRef])

  if (!open) return null

  return (
    <div
      className="ff-modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="ff-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ff-changelog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="ff-modal-header">
          <h2 id="ff-changelog-title">업데이트 내역</h2>
          <button
            ref={closeRef}
            type="button"
            className="ff-btn"
            onClick={onClose}
          >
            닫기
          </button>
        </header>
        <ul className="ff-changelog-list">
          {CHANGELOG.map((entry) => (
            <li key={`${entry.date}-${entry.text}`}>
              <time dateTime={entry.date}>{entry.date}</time>
              <span>{entry.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
