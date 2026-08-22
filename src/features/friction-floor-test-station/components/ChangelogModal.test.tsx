import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChangelogModal } from './ChangelogModal'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('ChangelogModal', () => {
  it('returns focus to the button that opened it after closing', () => {
    const trigger = document.createElement('button')
    trigger.textContent = '업데이트 내역'
    document.body.appendChild(trigger)
    const returnFocusRef = { current: trigger }
    let open = true
    const onClose = vi.fn(() => {
      open = false
    })
    const view = render(
      <ChangelogModal
        open={open}
        onClose={onClose}
        returnFocusRef={returnFocusRef}
      />,
    )

    expect(document.activeElement).toBe(screen.getByRole('button', { name: '닫기' }))

    fireEvent.click(screen.getByRole('button', { name: '닫기' }))
    view.rerender(
      <ChangelogModal
        open={open}
        onClose={onClose}
        returnFocusRef={returnFocusRef}
      />,
    )

    expect(onClose).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(trigger)
  })
})
