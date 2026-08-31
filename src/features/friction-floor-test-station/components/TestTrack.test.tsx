import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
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

  it('keeps an incorrect inline observation pending and explains how to recover', () => {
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
          [observation]: { distanceCm: '31', stopZone: '2' },
        }}
        confirmedObservationKeys={noConfirmedRecords}
        onSetObservation={vi.fn()}
        onConfirmObservation={onConfirmObservation}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: '기록 저장' }))

    expect(onConfirmObservation).not.toHaveBeenCalled()
    expect(
      screen.getByText(
        '시험대에서 본 값과 달라요. 이동 거리와 멈춤 구역을 다시 확인해 보세요.',
      ),
    ).toBeInTheDocument()
  })

  it('shows all observed values in the in-progress ledger', () => {
    const results = mission1Results.slice(0, 2)
    const keys = results.map((result, index) => observationKey(result, index))

    render(
      <TestTrack
        surfaces={SURFACE_CARDS.filter((surface) =>
          ['plastic', 'wood'].includes(surface.id),
        )}
        selectedSurfaceId="wood"
        sessionResults={results}
        running={false}
        onSelectSurface={vi.fn()}
        onRunTrial={vi.fn()}
        onNext={vi.fn()}
        observationDrafts={{
          [keys[0]]: { distanceCm: '80', stopZone: '5' },
          [keys[1]]: { distanceCm: '55', stopZone: '3' },
        }}
        confirmedObservationKeys={keys}
        onSetObservation={vi.fn()}
        onConfirmObservation={vi.fn()}
      />,
    )

    const ledger = screen.getByRole('region', { name: '기록한 결과' })
    expect(within(ledger).getByText('매끄러운 플라스틱')).toBeInTheDocument()
    expect(within(ledger).getByText('80cm')).toBeInTheDocument()
    expect(within(ledger).getByText('5구역')).toBeInTheDocument()
    expect(within(ledger).getByText('나무판')).toBeInTheDocument()
    expect(within(ledger).getByText('55cm')).toBeInTheDocument()
    expect(within(ledger).getByText('3구역')).toBeInTheDocument()
  })
})
