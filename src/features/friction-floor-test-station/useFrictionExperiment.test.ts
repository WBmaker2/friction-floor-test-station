import { afterEach, describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { getMissionLockReason } from '../../lib/missionProgress'
import { useFrictionExperiment } from './useFrictionExperiment'

describe('useFrictionExperiment', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('startMission(1) with empty completed sets feedback and stays on hub', () => {
    const { result } = renderHook(() => useFrictionExperiment())

    act(() => {
      result.current.goHub()
    })
    act(() => {
      result.current.startMission(1)
    })

    expect(result.current.screen).toBe('hub')
    expect(result.current.feedback).toBe(getMissionLockReason(1, new Set()))
  })

  it('startMission(0) enters condition screen', () => {
    const { result } = renderHook(() => useFrictionExperiment())

    act(() => {
      result.current.startMission(0)
    })

    expect(result.current.screen).toBe('condition')
    expect(result.current.missionId).toBe(0)
    expect(result.current.feedback).toBeNull()
  })

  it('startMission(5) enters report when mission 2 is complete', () => {
    const { result } = renderHook(() => useFrictionExperiment())

    act(() => {
      result.current.startMission(0)
    })
    act(() => {
      result.current.completeMission()
    })
    act(() => {
      result.current.startMission(1)
    })
    act(() => {
      result.current.completeMission()
    })
    act(() => {
      result.current.startMission(2)
    })
    act(() => {
      result.current.completeMission()
    })
    act(() => {
      result.current.startMission(5)
    })

    expect(result.current.screen).toBe('report')
    expect(result.current.missionId).toBe(5)
  })

  it('clears the pending running timer when the experiment unmounts', () => {
    vi.useFakeTimers()
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout')
    const { result, unmount } = renderHook(() => useFrictionExperiment())

    act(() => {
      result.current.startMission(0)
      result.current.completeMission()
      result.current.startMission(1)
      result.current.runTrial({ surfaceId: 'plastic' })
    })

    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalled()
    clearTimeoutSpy.mockRestore()
  })
})
