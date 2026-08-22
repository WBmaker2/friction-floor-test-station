import type { TrialResult } from '../data/types'

export function isMatchingReportPair(
  results: TrialResult[],
  surfaceId: string | null,
  distanceId: string | null,
): boolean {
  if (!surfaceId || !distanceId) return false

  return results.some(
    (result) =>
      result.surfaceId === surfaceId &&
      String(result.distanceCm) === distanceId,
  )
}
