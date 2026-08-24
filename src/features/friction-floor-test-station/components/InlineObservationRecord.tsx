import {
  isObservationDraftComplete,
  type ObservationDraft,
} from '../../../lib/observationRecord'

type InlineObservationRecordProps = {
  observationKey: string
  conditionLabel: string
  progressLabel: string
  draft?: ObservationDraft
  confirmed: boolean
  onChange: (field: keyof ObservationDraft, value: string) => void
  onConfirm: () => void
}

export function InlineObservationRecord({
  observationKey,
  conditionLabel,
  progressLabel,
  draft,
  confirmed,
  onChange,
  onConfirm,
}: InlineObservationRecordProps) {
  const complete = isObservationDraftComplete(draft)
  const distanceId = `${observationKey}-distance`
  const stopZoneId = `${observationKey}-stop-zone`
  const statusId = `${observationKey}-record-status`

  return (
    <section
      className={`ff-inline-record${confirmed ? ' is-complete' : ''}`}
      aria-labelledby={`${observationKey}-record-title`}
      data-observation-key={observationKey}
    >
      <div className="ff-inline-record-heading">
        <div>
          <p className="ff-eyebrow">{progressLabel}</p>
          <h2 id={`${observationKey}-record-title`}>이번 결과 기록</h2>
        </div>
        <span className="ff-inline-record-check" aria-hidden="true">
          {confirmed ? '✓' : '기록'}
        </span>
      </div>
      <p className="ff-inline-record-condition">{conditionLabel}</p>
      <p className="ff-note">
        시험대에서 본 값을 직접 적어 보세요. 먼저 관찰하고 기록하면 다음 시험을
        할 수 있어요.
      </p>

      <div className="ff-inline-record-fields">
        <label htmlFor={distanceId}>
          <span>이동 거리</span>
          <span className="ff-inline-record-unit">cm</span>
        </label>
        <input
          id={distanceId}
          className="ff-record-input"
          type="number"
          min="0"
          inputMode="numeric"
          aria-label={`${conditionLabel} 이동 거리 기록`}
          value={draft?.distanceCm ?? ''}
          onChange={(event) => onChange('distanceCm', event.target.value)}
        />

        <label htmlFor={stopZoneId}>
          <span>멈춤 구역</span>
          <span className="ff-inline-record-unit">1~5</span>
        </label>
        <select
          id={stopZoneId}
          className="ff-record-input"
          aria-label={`${conditionLabel} 멈춤 구역 기록`}
          value={draft?.stopZone ?? ''}
          onChange={(event) => onChange('stopZone', event.target.value)}
        >
          <option value="">구역 선택</option>
          {[1, 2, 3, 4, 5].map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </select>
      </div>

      <p id={statusId} className="ff-inline-record-status" aria-live="polite">
        {confirmed
          ? '이번 결과를 기록했어요. 다음 시험을 진행하세요.'
          : complete
            ? '입력한 값을 확인한 뒤 기록 저장을 눌러 주세요.'
            : '이동 거리와 멈춤 구역을 모두 입력하면 다음 시험을 할 수 있어요.'}
      </p>
      <button
        type="button"
        className={`ff-btn ff-btn-primary${!confirmed ? ' gi-pulse' : ''}`}
        disabled={!complete || confirmed}
        aria-describedby={statusId}
        onClick={onConfirm}
      >
        {confirmed ? '기록 완료' : '기록 저장'}
      </button>
    </section>
  )
}
