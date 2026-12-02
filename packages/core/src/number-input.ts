export interface NumberStepOptions {
  step?: number
  min?: number
  max?: number
}

/** Decimal places in a number's shortest representation, including exponent notation (1e-7 → 7). */
export function decimalPlaces(value: number): number {
  if (!Number.isFinite(value)) return 0
  const [coefficient = '', exponent = '0'] = String(value).toLowerCase().split('e')
  const [, decimal = ''] = coefficient.split('.')
  return Math.max(0, decimal.length - Number(exponent))
}

/**
 * Value after one stepper press. Keeps the decimals of both the step and the current value,
 * starts an empty or unparsable field from `min` (or 0), and clamps to `min`/`max`.
 */
export function stepNumberValue(value: string, direction: 1 | -1, options: NumberStepOptions = {}): string {
  const step = options.step !== undefined && Number.isFinite(options.step) && options.step > 0 ? options.step : 1
  const min = options.min !== undefined && Number.isFinite(options.min) ? options.min : undefined
  const max = options.max !== undefined && Number.isFinite(options.max) ? options.max : undefined
  const parsed = parseFloat(value)
  const current = Number.isFinite(parsed) ? parsed : min ?? 0
  const precision = Math.min(15, Math.max(decimalPlaces(step), decimalPlaces(current)))
  let next = Number((current + direction * step).toFixed(precision))
  if (min !== undefined) next = Math.max(next, min)
  if (max !== undefined) next = Math.min(next, max)
  return String(next)
}
