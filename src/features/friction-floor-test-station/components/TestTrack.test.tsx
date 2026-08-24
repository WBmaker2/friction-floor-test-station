import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mission1Results } from '../../../data/trialResults'
import { SURFACE_CARDS } from '../../../data/surfaceCards'
import { observationKey } from './observationContent'
import { TestTrack } from './TestTrack'

const emptyDrafts = {}
const noConfirmedRecords: string[] = []

function sharedRecordProps() {
  return {
    observationDrafts: emptyDrafts,
    confirmedObservationKeys: noConfirmedRecords,
    onSetObservation: vi.fn(),
    onConfirmObservation: vi.fn(),
  }
}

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
        {...sharedRecordProps()}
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
        {...sharedRecordProps()}
      />,
    )

    expect(
      screen.queryByRole('button', { name: '기록판으로' }),
    ).not.toBeInTheDocument()
  })

  it('shows an inline record panel after a trial stops', () => {
    render(
      <TestTrack
        surfaces={SURFACE_CARDS.filter((surface) => surface.id === 'rubber')}
        selectedSurfaceId="rubber"
        sessionResults={[mission1Results[2]]}
        running={false}
        onSelectSurface={vi.fn()}
        onRunTrial={vi.fn()}
        onNext={vi.fn()}
        {...sharedRecordProps()}
      />,
    )

    expect(
      screen.getByRole('heading', { name: '이번 결과 기록' }),
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText('고무 매트 이동 거리 기록'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '기록 저장' })).toBeDisabled()
  })

  it('confirms the current observation before allowing the next action', () => {
    const result = mission1Results[2]
    const observation = observationKey(result, 0)
    const onConfirmObservation = vi.fn()

    render(
      <TestTrack
        surfaces={SURFACE_CARDS.filter((surface) => surface.id === 'rubber')}
        selectedSurfaceId="rubber"
        sessionResults={[result]}
        running={false}
        onSelectSurface={vi.fn()}
        onRunTrial={vi.fn()}
        onNext={vi.fn()}
        observationDrafts={{
          [observation]: { distanceCm: '30', stopZone: '2' },
        }}
        confirmedObservationKeys={noConfirmedRecords}
        onSetObservation={vi.fn()}
        onConfirmObservation={onConfirmObservation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: '기록 저장' }))

    expect(onConfirmObservation).toHaveBeenCalledWith(observation)
  })
})
