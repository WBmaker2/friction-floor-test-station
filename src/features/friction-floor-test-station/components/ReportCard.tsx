import { useMemo, useState, type ReactNode } from 'react'
import { FRICTION_MISSIONS } from '../../../data/frictionMissions'
import { SURFACE_CARDS } from '../../../data/surfaceCards'
import { mission2Results, VIRTUAL_SCOPE_PHRASE } from '../../../data/trialResults'
import { isMatchingReportPair } from '../../../lib/reportValidation'

type ChipOption = { id: string; label: string }

const DIR_OPTIONS: ChipOption[] = [
  { id: 'right', label: '오른쪽' },
  { id: 'left', label: '왼쪽' },
]

const EFFECT_OPTIONS: ChipOption[] = [
  { id: 'hinder', label: '방해하' },
  { id: 'help', label: '돕' },
]

const CLOSE_EFFECT: ChipOption[] = [
  { id: 'stopped-sooner', label: '더 빨리 멈췄' },
  { id: 'went-farther', label: '더 멀리 갔' },
]

type ReportBlanks = {
  motionDir: string | null
  frictionDir: string | null
  closeSurface: string | null
  closeDistance: string | null
  closeEffect: string | null
  effectWord: string | null
}

const EMPTY: ReportBlanks = {
  motionDir: null,
  frictionDir: null,
  closeSurface: null,
  closeDistance: null,
  closeEffect: null,
  effectWord: null,
}

function surfaceName(id: string): string {
  return SURFACE_CARDS.find((s) => s.id === id)?.name ?? id
}

function labelOf(options: ChipOption[], id: string | null): string {
  if (!id) return '___'
  return options.find((o) => o.id === id)?.label ?? id
}

type ReportCardProps = {
  onComplete: () => void
  onBack?: () => void
}

export function ReportCard({ onComplete, onBack }: ReportCardProps) {
  const results = useMemo(() => {
    const mission2 = FRICTION_MISSIONS.find((m) => m.id === '2')
    return mission2?.fixedResults ?? mission2Results
  }, [])

  const surfaceOptions: ChipOption[] = results.map((r) => ({
    id: r.surfaceId,
    label: surfaceName(r.surfaceId),
  }))

  const [blanks, setBlanks] = useState<ReportBlanks>(EMPTY)
  const [copyMessage, setCopyMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function setBlank<K extends keyof ReportBlanks>(key: K, value: string) {
    setBlanks((prev) => ({ ...prev, [key]: value }))
    setError(null)
    setCopyMessage(null)
  }

  function setSurface(value: string) {
    setBlanks((prev) => ({
      ...prev,
      closeSurface: value,
      closeDistance: null,
    }))
    setError(null)
    setCopyMessage(null)
  }

  const distanceOptions = useMemo(
    () =>
      results
        .filter((result) => result.surfaceId === blanks.closeSurface)
        .map((result) => ({
          id: String(result.distanceCm),
          label: `${result.distanceCm}`,
        })),
    [blanks.closeSurface, results],
  )

  const reportText = useMemo(() => {
    const s1 = `물체는 ${labelOf(DIR_OPTIONS, blanks.motionDir)} 방향으로 움직였고, 마찰은 ${labelOf(DIR_OPTIONS, blanks.frictionDir)} 방향으로 작용했습니다.`
    const s2 = `같은 조건에서 ${labelOf(surfaceOptions, blanks.closeSurface)} 표면의 물체가 ${labelOf(distanceOptions, blanks.closeDistance)}cm 이동했습니다. 이는 운동을 방해하는 마찰의 영향으로 ${labelOf(CLOSE_EFFECT, blanks.closeEffect)}다고 설명할 수 있습니다. 마찰이 운동을 ${labelOf(EFFECT_OPTIONS, blanks.effectWord)}는 근거입니다.`
    return [VIRTUAL_SCOPE_PHRASE, s1, s2].join('\n')
  }, [blanks, surfaceOptions, distanceOptions])

  const allFilled = Object.values(blanks).every((v) => v !== null)
  const hasMatchingResult = isMatchingReportPair(
    results,
    blanks.closeSurface,
    blanks.closeDistance,
  )

  function validateReport(): boolean {
    if (!allFilled) {
      setError('두 문장의 빈칸을 모두 채워 주세요.')
      return false
    }
    if (!hasMatchingResult) {
      setError('선택한 표면과 이동 거리가 같은 결과 행인지 확인해 주세요.')
      return false
    }
    return true
  }

  async function handleCopy() {
    if (!validateReport()) return
    try {
      await navigator.clipboard.writeText(reportText)
      setCopyMessage('보고서를 복사했습니다.')
      setError(null)
    } catch {
      setCopyMessage(null)
      setError('다시 선택해 복사해 보세요')
    }
  }

  function handleComplete() {
    if (!validateReport()) return
    onComplete()
  }

  return (
    <section className="ff-report" aria-labelledby="ff-report-title">
      <p className="ff-eyebrow">미션 5 · 보고서</p>
      <h1 id="ff-report-title">마찰 연구 보고서</h1>
      <p className="ff-note">
        아래 표는 미션 2 결과예요. 문장 두 개만 칩으로 채워 보세요.
      </p>

      <div className="ff-table-wrap">
        <table className="ff-obs-table">
          <caption className="ff-visually-hidden">미션 2 고정 결과</caption>
          <thead>
            <tr>
              <th scope="col">표면</th>
              <th scope="col">이동 거리 (cm)</th>
              <th scope="col">멈춤 구역</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row) => (
              <tr key={row.surfaceId}>
                <td>{surfaceName(row.surfaceId)}</td>
                <td>{row.distanceCm}</td>
                <td>{row.stopZone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <BlankGroup
        legend="문장 1 · 방향"
        sentence="물체는 ___ 방향으로 움직였고, 마찰은 ___ 방향으로 작용했습니다."
      >
        <ChipRow
          label="운동 방향"
          options={DIR_OPTIONS}
          value={blanks.motionDir}
          onChange={(id) => setBlank('motionDir', id)}
        />
        <ChipRow
          label="마찰 방향"
          options={DIR_OPTIONS}
          value={blanks.frictionDir}
          onChange={(id) => setBlank('frictionDir', id)}
        />
      </BlankGroup>

      <BlankGroup
        legend="문장 2 · 결과와 설명"
        sentence="같은 조건에서 ___ 표면의 물체가 ___cm 이동했습니다. 마찰 때문에 ___다고 말할 수 있고, 마찰은 운동을 ___는 힘입니다."
      >
        <ChipRow
          label="표면"
          options={surfaceOptions}
          value={blanks.closeSurface}
          onChange={setSurface}
        />
        {blanks.closeSurface ? (
          <ChipRow
            label="거리"
            options={distanceOptions}
            value={blanks.closeDistance}
            onChange={(id) => setBlank('closeDistance', id)}
          />
        ) : (
          <p className="ff-note ff-field-hint">
            먼저 표면을 고르면 그 표면의 이동 거리만 선택할 수 있어요.
          </p>
        )}
        <ChipRow
          label="무슨 일"
          options={CLOSE_EFFECT}
          value={blanks.closeEffect}
          onChange={(id) => setBlank('closeEffect', id)}
        />
        <ChipRow
          label="마찰의 역할"
          options={EFFECT_OPTIONS}
          value={blanks.effectWord}
          onChange={(id) => setBlank('effectWord', id)}
        />
      </BlankGroup>

      <div className="ff-report-preview">
        <h2 className="ff-compare-title">결과 카드 미리보기</h2>
        <pre className="ff-report-text">{reportText}</pre>
      </div>

      {error ? (
        <p className="ff-feedback" aria-live="polite">
          {error}
        </p>
      ) : null}
      {copyMessage ? (
        <p className="ff-note" aria-live="polite">
          {copyMessage}
        </p>
      ) : null}

      <div className="ff-actions">
        {onBack ? (
          <button type="button" className="ff-btn" onClick={onBack}>
            미션 모음
          </button>
        ) : null}
        <button type="button" className="ff-btn" onClick={handleCopy}>
          복사하기
        </button>
        <button
          type="button"
          className="ff-btn ff-btn-primary gi-pulse"
          onClick={handleComplete}
        >
          미션 완료
        </button>
      </div>
    </section>
  )
}

function BlankGroup({
  legend,
  sentence,
  children,
}: {
  legend: string
  sentence: string
  children: ReactNode
}) {
  return (
    <fieldset className="ff-dir-fieldset ff-report-blank">
      <legend>{legend}</legend>
      <p className="ff-note">{sentence}</p>
      {children}
    </fieldset>
  )
}

function ChipRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: ChipOption[]
  value: string | null
  onChange: (id: string) => void
}) {
  return (
    <div className="ff-report-chip-row">
      <span className="ff-condition-label">{label}</span>
      <div className="ff-dir-choices" role="group" aria-label={label}>
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`ff-btn ff-btn-choice${value === opt.id ? ' is-active' : ''}`}
            aria-pressed={value === opt.id}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
