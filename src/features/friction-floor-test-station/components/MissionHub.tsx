import { FRICTION_MISSIONS } from '../../../data/frictionMissions'
import type { MissionId } from '../../../data/types'
import { canEnterMission, getMissionLockReason } from '../../../lib/missionProgress'

type MissionHubProps = {
  completedMissions: Set<MissionId>
  onSelectMission: (id: MissionId) => void
  onBack: () => void
}

export function MissionHub({
  completedMissions,
  onSelectMission,
  onBack,
}: MissionHubProps) {
  return (
    <section className="ff-hub" aria-labelledby="ff-hub-title">
      <header className="ff-hub-header">
        <h1 id="ff-hub-title">미션 허브</h1>
        <button type="button" className="ff-btn" onClick={onBack}>
          시작 화면
        </button>
      </header>
      <ul className="ff-mission-list">
        {FRICTION_MISSIONS.map((mission) => {
          const id = Number(mission.id) as MissionId
          const open = canEnterMission(id, completedMissions)
          const done = completedMissions.has(id)
          const reason = getMissionLockReason(id, completedMissions)
          let statusLabel = '열림'
          if (!open) statusLabel = '잠김'
          else if (done) statusLabel = '완료'

          return (
            <li key={mission.id} className="ff-mission-card">
              <button
                type="button"
                className="ff-card ff-mission-btn"
                disabled={!open}
                onClick={() => onSelectMission(id)}
                aria-label={`${mission.title} — ${statusLabel}${reason ? `. ${reason}` : ''}`}
              >
                <span className="ff-mission-id">미션 {mission.id}</span>
                <span className="ff-mission-title">{mission.title}</span>
                <span className="ff-mission-status">{statusLabel}</span>
                {reason ? <span className="ff-mission-lock">{reason}</span> : null}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
