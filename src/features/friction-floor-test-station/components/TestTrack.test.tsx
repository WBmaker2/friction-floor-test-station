import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mission1Results } from '../../../data/trialResults'
import { SURFACE_CARDS } from '../../../data/surfaceCards'
import { TestTrack } from './TestTrack'

describe('TestTrack prediction feedback', () => {
  it('shows the saved prediction beside the observed result', () => {
    render(
      <TestTrack
        surfaces={SURFACE_CARDS.filter((surface) => surface.id === 'plastic')}
        selectedSurfaceId="plastic"
        sessionResults={[mission1Results[0]]}
        predictions={{ plastic: { distanceBand: 'far', stopZone: 5 } }}
        running={false}
        onSelectSurface={vi.fn()}
        onRunTrial={vi.fn()}
        onNext={vi.fn()}
      />,
    )

    expect(screen.getByText('예측 확인')).toBeInTheDocument()
    expect(
      screen.getByText(/예측과 실제 결과가 맞았어요/),
    ).toBeInTheDocument()
  })

  it('waits for the final trial to stop before showing the record action', () => {
    const surfaces = SURFACE_CARDS.filter((surface) =>
      ['plastic', 'wood', 'rubber'].includes(surface.id),
    )
    render(
      <TestTrack
        surfaces={surfaces}
        selectedSurfaceId="rubber"
        sessionResults={mission1Results}
        running
        onSelectSurface={vi.fn()}
        onRunTrial={vi.fn()}
        onNext={vi.fn()}
      />,
    )

    expect(
      screen.queryByRole('button', { name: '기록판으로' }),
    ).not.toBeInTheDocument()
  })
})
