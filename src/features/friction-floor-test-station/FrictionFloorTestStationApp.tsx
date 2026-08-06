import type { ReactNode } from 'react'
import { FRICTION_MISSIONS } from '../../data/frictionMissions'
import type { Screen } from '../../data/types'
import { ChangelogModal } from './components/ChangelogModal'
import { DesignCritiquePanel } from './components/DesignCritiquePanel'
import { DirectionTrainer } from './components/DirectionTrainer'
import { ExperimentConditionPanel } from './components/ExperimentConditionPanel'
import { MissionHub } from './components/MissionHub'
import {
  MissionStepBar,
  stepsForMission,
} from './components/MissionStepBar'
import { ObservationTable } from './components/ObservationTable'
import { PredictionPanel } from './components/PredictionPanel'
import { ReportCard } from './components/ReportCard'
import { StartScreen } from './components/StartScreen'
import { TestTrack } from './components/TestTrack'
import { useFrictionExperiment } from './useFrictionExperiment'

const PLACEHOLDER_SCREENS: Screen[] = [
  'condition',
  'predict',
  'track',
  'record',
  'report',
  'direction',
  'design-critique',
]

function missionSurfaces(missionId: number | null) {
  if (missionId === null) return []
  return (
    FRICTION_MISSIONS.find((m) => m.id === String(missionId))?.surfaces ?? []
  )
}

export function FrictionFloorTestStationApp() {
  const experiment = useFrictionExperiment()
  const surfaces = missionSurfaces(experiment.missionId)
  const mid = experiment.missionId

  let body: ReactNode
  switch (experiment.screen) {
    case 'start':
      body = (
        <StartScreen
          onStart={() => experiment.startMission(0)}
          onHub={experiment.goHub}
          onChangelog={experiment.openChangelog}
        />
      )
      break
    case 'hub':
      body = (
        <MissionHub
          completedMissions={experiment.completedMissions}
          onSelectMission={experiment.startMission}
          onBack={experiment.goStart}
        />
      )
      break
    case 'condition':
      if (mid === 0) {
        body = (
          <ExperimentConditionPanel
            missionId={0}
            onNext={() => experiment.setScreen('direction')}
            onBack={experiment.goHub}
          />
        )
      } else if (mid === 1) {
        body = (
          <ExperimentConditionPanel
            missionId={1}
            surfaces={surfaces}
            selectedSurfaceId={experiment.selectedSurfaceId}
            onSelectSurface={experiment.selectSurface}
            onNext={() => experiment.setScreen('predict')}
            onBack={experiment.goHub}
          />
        )
      } else if (mid === 2) {
        body = (
          <ExperimentConditionPanel
            missionId={2}
            surfaces={surfaces}
            selectedSurfaceId={experiment.selectedSurfaceId}
            onSelectSurface={experiment.selectSurface}
            onNext={() => experiment.setScreen('track')}
            onBack={experiment.goHub}
          />
        )
      } else if (mid === 3) {
        body = (
          <ExperimentConditionPanel
            missionId={3}
            surfaces={surfaces}
            selectedSurfaceId={experiment.selectedSurfaceId}
            onSelectSurface={experiment.selectSurface}
            onNext={() => experiment.setScreen('design-critique')}
            onBack={experiment.goHub}
          />
        )
      } else if (mid === 4) {
        body = (
          <ExperimentConditionPanel
            missionId={4}
            surfaces={surfaces}
            selectedSurfaceId={experiment.selectedSurfaceId}
            onSelectSurface={experiment.selectSurface}
            onNext={() => experiment.setScreen('predict')}
            onBack={experiment.goHub}
          />
        )
      } else if (mid !== null) {
        body = (
          <section className="ff-placeholder" aria-live="polite">
            <h1>화면: condition</h1>
            <p>미션 ID: {mid}</p>
            <button type="button" className="ff-btn" onClick={experiment.goHub}>
              미션 모음으로
            </button>
          </section>
        )
      } else {
        body = null
      }
      break
    case 'direction':
      body = (
        <DirectionTrainer
          onComplete={experiment.completeMission}
          onBack={experiment.goHub}
        />
      )
      break
    case 'design-critique':
      body = (
        <DesignCritiquePanel
          onPass={() => {
            experiment.selectSurface('wood')
            experiment.setScreen('track')
          }}
          onBack={() => experiment.setScreen('condition')}
        />
      )
      break
    case 'predict':
      if (mid === 1 || mid === 4) {
        body = (
          <PredictionPanel
            missionId={mid}
            surfaces={surfaces}
            predictions={experiment.predictions}
            onSetPrediction={experiment.setPrediction}
            onSubmit={() => {
              if (mid === 4) experiment.selectSurface('plastic')
              experiment.setScreen('track')
            }}
            onBack={() => experiment.setScreen('condition')}
          />
        )
      } else {
        body = (
          <section className="ff-placeholder" aria-live="polite">
            <h1>화면: predict</h1>
            <p>미션 ID: {mid === null ? '없음' : mid}</p>
            <button type="button" className="ff-btn" onClick={experiment.goHub}>
              미션 모음으로
            </button>
          </section>
        )
      }
      break
    case 'track':
      if (mid === 1 || mid === 2 || mid === 3 || mid === 4) {
        const backScreen =
          mid === 2
            ? 'condition'
            : mid === 3
              ? 'design-critique'
              : 'predict'
        const backLabel =
          mid === 2
            ? '조건으로'
            : mid === 3
              ? '설계 비판으로'
              : '예측으로'
        body = (
          <TestTrack
            surfaces={surfaces}
            selectedSurfaceId={
              mid === 3
                ? 'wood'
                : mid === 4
                  ? 'plastic'
                  : experiment.selectedSurfaceId
            }
            sessionResults={experiment.sessionResults}
            running={experiment.running}
            missionId={mid}
            onSelectSurface={experiment.selectSurface}
            onRunTrial={experiment.runTrial}
            onNext={() => experiment.setScreen('record')}
            onBack={() => experiment.setScreen(backScreen)}
            backLabel={backLabel}
          />
        )
      } else {
        body = (
          <section className="ff-placeholder" aria-live="polite">
            <h1>화면: track</h1>
            <p>미션 ID: {mid === null ? '없음' : mid}</p>
            <button type="button" className="ff-btn" onClick={experiment.goHub}>
              미션 모음으로
            </button>
          </section>
        )
      }
      break
    case 'record':
      if (mid === 1 || mid === 2 || mid === 3 || mid === 4) {
        body = (
          <ObservationTable
            surfaces={surfaces}
            sessionResults={experiment.sessionResults}
            missionId={mid}
            onComplete={experiment.completeMission}
            onBack={() => experiment.setScreen('track')}
          />
        )
      } else {
        body = (
          <section className="ff-placeholder" aria-live="polite">
            <h1>화면: record</h1>
            <p>미션 ID: {mid === null ? '없음' : mid}</p>
            <button type="button" className="ff-btn" onClick={experiment.goHub}>
              미션 모음으로
            </button>
          </section>
        )
      }
      break
    case 'report':
      body = (
        <ReportCard
          onComplete={experiment.completeMission}
          onBack={experiment.goHub}
        />
      )
      break
    default:
      if (PLACEHOLDER_SCREENS.includes(experiment.screen)) {
        body = (
          <section className="ff-placeholder" aria-live="polite">
            <h1>화면: {experiment.screen}</h1>
            <p>미션 ID: {mid === null ? '없음' : mid}</p>
            <button type="button" className="ff-btn" onClick={experiment.goHub}>
              미션 모음으로
            </button>
          </section>
        )
      } else {
        body = null
      }
  }

  return (
    <div className="ff-app">
      {experiment.feedback ? (
        <div className="ff-feedback" role="status">
          {experiment.feedback}
        </div>
      ) : null}
      {mid !== null &&
      experiment.screen !== 'start' &&
      experiment.screen !== 'hub' ? (
        <MissionStepBar
          steps={stepsForMission(mid)}
          current={experiment.screen}
        />
      ) : null}
      {body}
      <ChangelogModal
        open={experiment.changelogOpen}
        onClose={experiment.closeChangelog}
      />
    </div>
  )
}
