import { useMemo, useState, type ReactNode } from 'react'
import { FRICTION_MISSIONS } from '../../../data/frictionMissions'
import { SURFACE_CARDS } from '../../../data/surfaceCards'
import { mission2Results, VIRTUAL_SCOPE_PHRASE } from '../../../data/trialResults'

type ChipOption = { id: string; label: string }

const DIR_OPTIONS: ChipOption[] = [
  { id: 'right', label: '오른쪽' },
  { id: 'left', label: '왼쪽' },
]

const SAME_OPTIONS: ChipOption[] = [
  { id: 'object-push-start', label: '물체·밀기 힘·출발점' },
  { id: 'surface-only-same', label: '표면' },
]

const CHANGED_OPTIONS: ChipOption[] = [
  { id: 'surface', label: '표면' },
  { id: 'push', label: '밀기 힘' },
  { id: 'mass', label: '질량' },
]

const EFFECT_OPTIONS: ChipOption[] = [
  { id: 'hinder', label: '방해하' },
  { id: 'help', label: '돕' },
]

const COMPARE_OPTIONS: ChipOption[] = [
  { id: 'farther', label: '더 멀리' },
  { id: 'shorter', label: '더 짧게' },
]

const CLOSE_EFFECT: ChipOption[] = [
  { id: 'stopped-sooner', label: '더 빨리 멈췄' },
  { id: 'went-farther', label: '더 멀리 갔' },
]

type ReportBlanks = {
  motionDir: string | null
  frictionDir: string | null
  sameCond: string | null
  changedVar: string | null
  surfaceA: string | null
  distanceA: string | null
  surfaceB: string | null
  compareWord: string | null
  effectWord: string | null
  closeSurface: string | null
  closeDistance: string | null
  closeEffect: string | null
}

const EMPTY: ReportBlanks = {
  motionDir: null,
  frictionDir: null,
  sameCond: null,
  changedVar: null,
  surfaceA: null,
  distanceA: null,
  surfaceB: null,
  compareWord: null,
  effectWord: null,
  closeSurface: null,
  closeDistance: null,
  closeEffect: null,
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
  const distanceOptions: ChipOption[] = results.map((r) => ({
    id: String(r.distanceCm),
    label: `${r.distanceCm}`,
  }))

  const [blanks, setBlanks] = useState<ReportBlanks>(EMPTY)
  const [copyMessage, setCopyMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function setBlank<K extends keyof ReportBlanks>(key: K, value: string) {
    setBlanks((prev) => ({ ...prev, [key]: value }))
    setError(null)
    setCopyMessage(null)
  }

  const reportText = useMemo(() => {
    const s1 = `물체는 ${labelOf(DIR_OPTIONS, blanks.motionDir)} 방향으로 움직였고, 마찰은 ${labelOf(DIR_OPTIONS, blanks.frictionDir)} 방향으로 작용했습니다.`
    const s2 = `${labelOf(SAME_OPTIONS, blanks.sameCond)} 조건은 같고 ${labelOf(CHANGED_OPTIONS, blanks.changedVar)}만 달라서 표면의 영향을 비교할 수 있습니다.`
    const s3 = `${labelOf(surfaceOptions, blanks.surfaceA)} 표면에서 ${labelOf(distanceOptions, blanks.distanceA)}cm 이동했으므로 ${labelOf(surfaceOptions, blanks.surfaceB)} 표면보다 ${labelOf(COMPARE_OPTIONS, blanks.compareWord)} 움직였습니다.`
    const s4 = `이 결과는 마찰이 물체의 운동을 ${labelOf(EFFECT_OPTIONS, blanks.effectWord)}는 데 영향을 주었다는 근거입니다.`
    const s5 = `같은 조건에서 ${labelOf(surfaceOptions, blanks.closeSurface)} 표면의 물체가 ${labelOf(distanceOptions, blanks.closeDistance)}cm 이동했습니다. 이는 운동을 방해하는 마찰의 영향으로 ${labelOf(CLOSE_EFFECT, blanks.closeEffect)}다고 설명할 수 있습니다.`
    return [VIRTUAL_SCOPE_PHRASE, s1, s2, s3, s4, s5].join('\n')
  }, [blanks, surfaceOptions, distanceOptions])

  const allFilled = Object.values(blanks).every((v) => v !== null)

  async function handleCopy() {
    if (!allFilled) {
      setError('빈칸을 모두 채운 뒤 복사해 주세요.')
      return
    }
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
    if (!allFilled) {
      setError('빈칸을 모두 채워 보고서를 완성해 주세요.')
      return
    }
    onComplete()
  }

  return (
    <section className="ff-report" aria-labelledby="ff-report-title">
      <p className="ff-eyebrow">미션 5 · 보고서</p>
      <h1 id="ff-report-title">마찰 연구 보고서</h1>
      <p className="ff-note">
        데이터는 미션 2 결과 4건을 사용합니다. 빈칸을 칩으로 채워 문장을
        조립하세요. 자유 입력은 없습니다.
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
        legend="운동·마찰 방향"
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
        legend="비교 조건"
        sentence="___ 조건은 같고 ___만 달라서 표면의 영향을 비교할 수 있습니다."
      >
        <ChipRow
          label="같은 조건"
          options={SAME_OPTIONS}
          value={blanks.sameCond}
          onChange={(id) => setBlank('sameCond', id)}
        />
        <ChipRow
          label="달라진 것"
          options={CHANGED_OPTIONS}
          value={blanks.changedVar}
          onChange={(id) => setBlank('changedVar', id)}
        />
      </BlankGroup>

      <BlankGroup
        legend="거리 비교"
        sentence="___ 표면에서 ___cm 이동했으므로 ___ 표면보다 더 멀리/짧게 움직였습니다."
      >
        <ChipRow
          label="기준 표면"
          options={surfaceOptions}
          value={blanks.surfaceA}
          onChange={(id) => setBlank('surfaceA', id)}
        />
        <ChipRow
          label="이동 거리"
          options={distanceOptions}
          value={blanks.distanceA}
          onChange={(id) => setBlank('distanceA', id)}
        />
        <ChipRow
          label="비교 표면"
          options={surfaceOptions}
          value={blanks.surfaceB}
          onChange={(id) => setBlank('surfaceB', id)}
        />
        <ChipRow
          label="비교 말"
          options={COMPARE_OPTIONS}
          value={blanks.compareWord}
          onChange={(id) => setBlank('compareWord', id)}
        />
      </BlankGroup>

      <BlankGroup
        legend="마찰의 역할"
        sentence="이 결과는 마찰이 물체의 운동을 ___하는 데 영향을 주었다는 근거입니다."
      >
        <ChipRow
          label="역할"
          options={EFFECT_OPTIONS}
          value={blanks.effectWord}
          onChange={(id) => setBlank('effectWord', id)}
        />
      </BlankGroup>

      <BlankGroup
        legend="마무리 문장"
        sentence="같은 조건에서 ___ 표면의 물체가 ___cm 이동했습니다. 이는 운동을 방해하는 마찰의 영향으로 ___했다고 설명할 수 있습니다."
      >
        <ChipRow
          label="표면"
          options={surfaceOptions}
          value={blanks.closeSurface}
          onChange={(id) => setBlank('closeSurface', id)}
        />
        <ChipRow
          label="거리"
          options={distanceOptions}
          value={blanks.closeDistance}
          onChange={(id) => setBlank('closeDistance', id)}
        />
        <ChipRow
          label="설명"
          options={CLOSE_EFFECT}
          value={blanks.closeEffect}
          onChange={(id) => setBlank('closeEffect', id)}
        />
      </BlankGroup>

      <div className="ff-report-preview" role="status">
        <h2 className="ff-compare-title">결과 카드 미리보기</h2>
        <pre className="ff-report-text">{reportText}</pre>
      </div>

      {error ? (
        <p className="ff-feedback" role="status">
          {error}
        </p>
      ) : null}
      {copyMessage ? (
        <p className="ff-note" role="status">
          {copyMessage}
        </p>
      ) : null}

      <div className="ff-actions">
        {onBack ? (
          <button type="button" className="ff-btn" onClick={onBack}>
            미션 허브
          </button>
        ) : null}
        <button type="button" className="ff-btn" onClick={handleCopy}>
          복사하기
        </button>
        <button
          type="button"
          className="ff-btn ff-btn-primary"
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
            className={`ff-btn${value === opt.id ? ' is-active' : ''}`}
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
