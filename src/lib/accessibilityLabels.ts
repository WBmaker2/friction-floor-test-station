export function trialAriaLabel(input: {
  name: string
  distanceCm: number
  stopZone: number
}): string {
  return `${input.name}, 이동 거리 ${input.distanceCm}cm, 멈춤 구역 ${input.stopZone}`
}
