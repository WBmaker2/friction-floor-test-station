import { useCallback, useEffect, useRef, useState } from 'react'
import { FRICTION_MISSIONS } from '../../data/frictionMissions'
import type { MissionId, Screen, TrialQuery, TrialResult } from '../../data/types'
import { getTrialResult } from '../../lib/frictionTrial'
import { canEnterMission, getMissionLockReason } from '../../lib/missionProgress'
import {
  isObservationDraftComplete,
  type ObservationDraft,
} from '../../lib/observationRecord'

export type Prediction = { distanceBand: string; stopZone: number }

export type ExperimentState = {
  screen: Screen
  missionId: MissionId | null
  completedMissions: Set<MissionId>
  selectedSurfaceId: string | null
  predictions: Record<string, Prediction>
  sessionResults: TrialResult[]
  observationDrafts: Record<string, ObservationDraft>
  confirmedObservationKeys: string[]
  feedback: string | null
  running: boolean
  changelogOpen: boolean
}

function firstScreenForMission(id: MissionId): Screen {
  if (id === 5) return 'report'
  return 'condition'
}

const sessionDefaults = {
  selectedSurfaceId: null as string | null,
  predictions: {} as Record<string, Prediction>,
  sessionResults: [] as TrialResult[],
  observationDrafts: {} as Record<string, ObservationDraft>,
  confirmedObservationKeys: [] as string[],
  feedback: null as string | null,
  running: false,
}

export function useFrictionExperiment() {
  const [state, setState] = useState<ExperimentState>({
    screen: 'start',
    missionId: null,
    completedMissions: new Set(),
    ...sessionDefaults,
    changelogOpen: false,
  })
  const trialTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (trialTimerRef.current !== null) {
        window.clearTimeout(trialTimerRef.current)
        trialTimerRef.current = null
      }
    }
  }, [])

  const goStart = useCallback(() => {
    setState((s) => ({
      ...s,
      screen: 'start',
      missionId: null,
      feedback: null,
    }))
  }, [])

  const goHub = useCallback(() => {
    setState((s) => ({
      ...s,
      screen: 'hub',
      missionId: null,
      feedback: null,
    }))
  }, [])

  const resetSession = useCallback(() => {
    setState((s) => ({
      ...s,
      ...sessionDefaults,
    }))
  }, [])

  const startMission = useCallback((id: MissionId) => {
    setState((s) => {
      if (!canEnterMission(id, s.completedMissions)) {
        return {
          ...s,
          screen: 'hub',
          feedback: getMissionLockReason(id, s.completedMissions),
        }
      }
      return {
        ...s,
        ...sessionDefaults,
        missionId: id,
        screen: firstScreenForMission(id),
        feedback: null,
      }
    })
  }, [])

  const setScreen = useCallback((screen: Screen) => {
    setState((s) => ({ ...s, screen, feedback: null }))
  }, [])

  const selectSurface = useCallback((surfaceId: string | null) => {
    setState((s) => ({ ...s, selectedSurfaceId: surfaceId }))
  }, [])

  const setPrediction = useCallback(
    (surfaceId: string, prediction: Prediction) => {
      setState((s) => ({
        ...s,
        predictions: { ...s.predictions, [surfaceId]: prediction },
      }))
    },
    [],
  )

  const setObservationDraft = useCallback(
    (key: string, field: keyof ObservationDraft, value: string) => {
      setState((s) => ({
        ...s,
        observationDrafts: {
          ...s.observationDrafts,
          [key]: {
            distanceCm: s.observationDrafts[key]?.distanceCm ?? '',
            stopZone: s.observationDrafts[key]?.stopZone ?? '',
            [field]: value,
          },
        },
        confirmedObservationKeys: s.confirmedObservationKeys.filter(
          (observationKey) => observationKey !== key,
        ),
      }))
    },
    [],
  )

  const confirmObservation = useCallback((key: string) => {
    setState((s) => {
      if (!isObservationDraftComplete(s.observationDrafts[key])) return s
      if (s.confirmedObservationKeys.includes(key)) return s
      return {
        ...s,
        confirmedObservationKeys: [...s.confirmedObservationKeys, key],
      }
    })
  }, [])

  const runTrial = useCallback((query: TrialQuery) => {
    setState((s) => {
      if (s.missionId === null) {
        return { ...s, feedback: '미션이 선택되지 않았습니다.', running: false }
      }
      const mission = FRICTION_MISSIONS.find((m) => m.id === String(s.missionId))
      if (!mission) {
        return { ...s, feedback: '미션 데이터를 찾을 수 없습니다.', running: false }
      }
      try {
        const result = getTrialResult(mission, query)
        return {
          ...s,
          sessionResults: [...s.sessionResults, result],
          running: true,
          feedback: null,
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : '시험 결과를 가져오지 못했습니다.'
        return { ...s, feedback: message, running: false }
      }
    })
    if (trialTimerRef.current !== null) {
      window.clearTimeout(trialTimerRef.current)
    }
    trialTimerRef.current = window.setTimeout(() => {
      trialTimerRef.current = null
      setState((s) => (s.running ? { ...s, running: false } : s))
    }, 1600)
  }, [])

  const completeMission = useCallback(() => {
    setState((s) => {
      if (s.missionId === null) return s
      const next = new Set(s.completedMissions)
      next.add(s.missionId)
      return {
        ...s,
        completedMissions: next,
        screen: 'hub',
        missionId: null,
        ...sessionDefaults,
      }
    })
  }, [])

  const openChangelog = useCallback(() => {
    setState((s) => ({ ...s, changelogOpen: true }))
  }, [])

  const closeChangelog = useCallback(() => {
    setState((s) => ({ ...s, changelogOpen: false }))
  }, [])

  return {
    ...state,
    goStart,
    goHub,
    startMission,
    setScreen,
    selectSurface,
    setPrediction,
    setObservationDraft,
    confirmObservation,
    runTrial,
    completeMission,
    resetSession,
    openChangelog,
    closeChangelog,
  }
}
