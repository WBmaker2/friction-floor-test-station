import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mission1Results } from '../../../data/trialResults'
import { SURFACE_CARDS } from '../../../data/surfaceCards'
import { ObservationTable } from './ObservationTable'

describe('ObservationTable', () => {
  it('requires direct observation entries before accepting the comparison answer', () => {
    const onComplete = vi.fn()
    render(
      <ObservationTable
        surfaces={SURFACE_CARDS.filter((surface) =>
          ['plastic', 'wood', 'rubber'].includes(surface.id),
        )}
        sessionResults={mission1Results}
        missionId={1}
        onComplete={onComplete}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: '확인하기' }))

    expect(onComplete).not.toHaveBeenCalled()
    expect(
      screen.getByText('각 조건의 이동 거리와 멈춤 구역을 모두 기록해 주세요.'),
    ).toBeInTheDocument()
  })

  it('accepts the evidence answer after every observed row is recorded correctly', () => {
    const onComplete = vi.fn()
    render(
      <ObservationTable
        surfaces={SURFACE_CARDS.filter((surface) =>
          ['plastic', 'wood', 'rubber'].includes(surface.id),
        )}
        sessionResults={mission1Results}
        missionId={1}
        onComplete={onComplete}
      />,
    )

    const distances = screen.getAllByRole('spinbutton')
    const zones = screen.getAllByRole('combobox')
    mission1Results.forEach((result, index) => {
      fireEvent.change(distances[index], { target: { value: String(result.distanceCm) } })
      fireEvent.change(zones[index], { target: { value: String(result.stopZone) } })
    })
    fireEvent.click(
      screen.getByRole('button', {
        name: /이동 거리와 멈춤 구역을 보면/,
      }),
    )
    fireEvent.click(screen.getByRole('button', { name: '확인하기' }))

    expect(onComplete).toHaveBeenCalledOnce()
  })
})
