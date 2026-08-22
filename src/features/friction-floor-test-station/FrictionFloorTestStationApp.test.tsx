import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FrictionFloorTestStationApp } from './FrictionFloorTestStationApp'

afterEach(() => {
  vi.restoreAllMocks()
})

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

describe('FrictionFloorTestStationApp screen transitions', () => {
  it('scrolls to and focuses the new heading after moving to the next screen', () => {
    const scrollTo = vi.mocked(window.scrollTo)
    render(<FrictionFloorTestStationApp />)

    fireEvent.click(screen.getByRole('button', { name: '시작하기' }))

    const conditionHeading = screen.getByRole('heading', { name: '시험 조건' })
    expect(document.activeElement).toBe(conditionHeading)
    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'auto',
    })
  })

  it('keeps the skip link pointed at the main landmark', () => {
    render(<FrictionFloorTestStationApp />)

    expect(screen.getByRole('link', { name: '본문으로 건너뛰기' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
  })

  it('does not steal initial keyboard focus in StrictMode', () => {
    render(
      <StrictMode>
        <FrictionFloorTestStationApp />
      </StrictMode>,
    )

    expect(document.activeElement).not.toBe(
      screen.getByRole('heading', { name: '마찰 바닥 시험장' }),
    )
  })
})
