type StartScreenProps = {
  onStart: () => void
  onHub: () => void
  onChangelog: () => void
}

export function StartScreen({ onStart, onHub, onChangelog }: StartScreenProps) {
  return (
    <section className="ff-start" aria-labelledby="ff-start-title">
      <p className="ff-eyebrow">가상 실험실</p>
      <h1 id="ff-start-title">마찰 바닥 시험장</h1>
      <p className="ff-concept">
        마찰은 서로 닿은 면이 미끄러질 때 운동을 방해하는 힘입니다.
      </p>
      <p className="ff-note">
        이 앱은 실제 제동이 아닌 가상 시험입니다. 화면의 이동 거리는 미리
        정해진 결과이며, 실제 도로·차량 제동과는 다릅니다.
      </p>
      <div className="ff-actions">
        <button type="button" className="ff-btn ff-btn-primary" onClick={onStart}>
          시작하기
        </button>
        <button type="button" className="ff-btn" onClick={onHub}>
          미션 모음
        </button>
        <button type="button" className="ff-btn" onClick={onChangelog}>
          업데이트 내역
        </button>
      </div>
    </section>
  )
}
