import type { SurfaceCard as SurfaceCardData, TrialResult } from '../../../data/types'
import {
  isObservationDraftComplete,
  type ObservationDraft,
} from '../../../lib/observationRecord'
import { observationKey, rowLabel } from './observationContent'

type ObservationLedgerProps = {
  surfaces: SurfaceCardData[]
  results: TrialResult[]
  observationDrafts: Record<string, ObservationDraft>
  confirmedObservationKeys: string[]
}

function valueOrPlaceholder(value: string | undefined, suffix = '') {
  const trimmed = value?.trim()
  return trimmed ? `${trimmed}${suffix}` : '아직 적지 않음'
}

export function ObservationLedger({
  surfaces,
  results,
  observationDrafts,
  confirmedObservationKeys,
}: ObservationLedgerProps) {
  if (results.length === 0) return null

  const confirmedCount = results.filter((result, index) =>
    confirmedObservationKeys.includes(observationKey(result, index)),
  ).length

  return (
    <section
      className="ff-observation-ledger"
      aria-labelledby="ff-observation-ledger-title"
    >
      <div className="ff-observation-ledger-heading">
        <h2 id="ff-observation-ledger-title">기록한 결과</h2>
        <span className="ff-observation-ledger-count">
          {confirmedCount}/{results.length} 확인
        </span>
      </div>
      <p className="ff-note ff-observation-ledger-note">
        시험한 결과를 한눈에 보고, 표면별 차이를 비교해 보세요.
      </p>
      <ol className="ff-observation-ledger-list">
        {results.map((result, index) => {
          const key = observationKey(result, index)
          const draft = observationDrafts[key]
          const confirmed = confirmedObservationKeys.includes(key)
          const complete = isObservationDraftComplete(draft)
          const status = confirmed
            ? '기록 완료'
            : complete
              ? '다시 확인'
              : '기록 중'

          return (
            <li
              key={key}
              className={`ff-observation-ledger-item${confirmed ? ' is-confirmed' : ''}`}
            >
              <div className="ff-observation-ledger-item-heading">
                <strong>{rowLabel(surfaces, result)}</strong>
                <span>{status}</span>
              </div>
              <dl>
                <div>
                  <dt>이동 거리</dt>
                  <dd>{valueOrPlaceholder(draft?.distanceCm, 'cm')}</dd>
                </div>
                <div>
                  <dt>멈춤 구역</dt>
                  <dd>{valueOrPlaceholder(draft?.stopZone, '구역')}</dd>
                </div>
              </dl>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
