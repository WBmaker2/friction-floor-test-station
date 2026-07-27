export type VariableControlInput = {
  sameObject: boolean
  sameMass: boolean
  sameStart: boolean
  samePush: boolean
  flatSlope: boolean
  surfaceChanged: boolean
}

export type VariableControlResult = {
  ok: boolean
  feedbackKey?: string
}

export function evaluateVariableControl(
  input: VariableControlInput,
): VariableControlResult {
  if (
    input.sameObject &&
    input.sameMass &&
    input.sameStart &&
    input.samePush &&
    input.flatSlope &&
    input.surfaceChanged
  ) {
    return { ok: true }
  }

  if (!input.samePush) {
    return { ok: false, feedbackKey: 'extra-variable-push' }
  }

  return { ok: false, feedbackKey: 'two-variables' }
}
