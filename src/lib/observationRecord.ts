export type ObservationRow = {
  key: string
  distanceCm: number
  stopZone: number
}

export type ObservationDraft = {
  distanceCm: string
  stopZone: string
}

export type ObservationRecordState =
  | 'incomplete'
  | 'mismatch'
  | 'correct'

export function isObservationDraftComplete(
  draft?: ObservationDraft,
): boolean {
  return Boolean(draft?.distanceCm.trim() && draft.stopZone.trim())
}

export function getObservationRecordState(
  rows: ObservationRow[],
  drafts: Record<string, ObservationDraft>,
): ObservationRecordState {
  if (
    rows.some((row) => {
      const draft = drafts[row.key]
      return !draft?.distanceCm.trim() || !draft.stopZone.trim()
    })
  ) {
    return 'incomplete'
  }

  if (
    rows.some((row) => {
      const draft = drafts[row.key]
      return (
        Number(draft.distanceCm) !== row.distanceCm ||
        Number(draft.stopZone) !== row.stopZone
      )
    })
  ) {
    return 'mismatch'
  }

  return 'correct'
}
