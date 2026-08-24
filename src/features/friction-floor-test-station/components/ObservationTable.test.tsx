import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { mission1Results } from '../../../data/trialResults'
import { SURFACE_CARDS } from '../../../data/surfaceCards'
import type { ObservationDraft } from '../../../lib/observationRecord'
import { observationKey } from './observationContent'
import { ObservationTable } from './ObservationTable'

function StatefulObservationTable({ onComplete }: { onComplete: () => void }) {
  const [observationDrafts, setObservationDrafts] = useState<
    Record<string, ObservationDraft>
  >({})

  return (
    <ObservationTable
      surfaces={SURFACE_CARDS.filter((surface) =>
        ['plastic', 'wood', 'rubber'].includes(surface.id),
      )}
      sessionResults={mission1Results}
      missionId={1}
      onComplete={onComplete}
      observationDrafts={observationDrafts}
      onSetObservation={(key, field, value) =>
        setObservationDrafts((previous) => ({
          ...previous,
          [key]: {
            distanceCm: previous[key]?.distanceCm ?? '',
            stopZone: previous[key]?.stopZone ?? '',
            [field]: value,
          },
        }))
      }
    />
  )
}

describe('ObservationTable', () => {
  it('requires direct observation entries before accepting the comparison answer', () => {
    const onComplete = vi.fn()
    render(<StatefulObservationTable onComplete={onComplete} />)

    fireEvent.click(screen.getByRole('button', { name: '확인하기' }))

    expect(onComplete).not.toHaveBeenCalled()
    expect(
      screen.getByText('각 조건의 이동 거리와 멈춤 구역을 모두 기록해 주세요.'),
    ).toBeInTheDocument()
  })

  it('accepts the evidence answer after every observed row is recorded correctly', () => {
    const onComplete = vi.fn()
    render(<StatefulObservationTable onComplete={onComplete} />)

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

  it('reuses shared observation drafts and reports edits to the parent', () => {
    const onSetObservation = vi.fn()
    const observation = mission1Results[0]
    const key = observationKey(observation, 0)

    render(
      <ObservationTable
        surfaces={SURFACE_CARDS.filter((surface) =>
          ['plastic', 'wood', 'rubber'].includes(surface.id),
        )}
        sessionResults={[observation]}
        missionId={1}
        onComplete={vi.fn()}
        observationDrafts={{
          [key]: { distanceCm: '80', stopZone: '5' },
        }}
        onSetObservation={onSetObservation}
      />,
    )

    const distance = screen.getByLabelText('매끄러운 플라스틱 이동 거리 기록')
    expect(distance).toHaveValue(80)
    fireEvent.change(distance, { target: { value: '75' } })

    expect(onSetObservation).toHaveBeenCalledWith(key, 'distanceCm', '75')
  })
})
