import { describe, expect, it } from 'vitest'
import { decimalPlaces, stepNumberValue } from '../number-input.js'

describe('decimalPlaces', () => {
  it('counts plain and exponent decimals', () => {
    expect([1, 0.1, 1.25, 1e-7, 2.5e-3, 1e21, NaN, Infinity].map(decimalPlaces)).toEqual([0, 1, 2, 7, 4, 0, 0, 0])
  })
})

describe('stepNumberValue', () => {
  it('keeps the current value decimals when the step is an integer', () => {
    expect(stepNumberValue('1.25', 1)).toBe('2.25')
    expect(stepNumberValue('1.25', -1)).toBe('0.25')
  })

  it('avoids binary floating point noise for decimal steps', () => {
    expect(stepNumberValue('0.1', 1, { step: 0.2 })).toBe('0.3')
    expect(stepNumberValue('0.0000001', 1, { step: 1e-7 })).toBe('2e-7')
  })

  it('steps from zero instead of treating 0 as an empty field', () => {
    expect(stepNumberValue('0', 1, { min: -10 })).toBe('1')
    expect(stepNumberValue('0', -1, { min: -10 })).toBe('-1')
  })

  it('starts an empty or invalid field from min, or 0 without one', () => {
    expect(stepNumberValue('', 1, { min: 5 })).toBe('6')
    expect(stepNumberValue('abc', -1)).toBe('-1')
    expect(stepNumberValue('', 1)).toBe('1')
  })

  it('clamps to finite bounds and ignores non-finite ones', () => {
    expect(stepNumberValue('9.5', 1, { max: 10 })).toBe('10')
    expect(stepNumberValue('1', -1, { min: 0.5 })).toBe('0.5')
    expect(stepNumberValue('1', 1, { min: NaN, max: Infinity })).toBe('2')
  })

  it('falls back to a step of 1 for zero, negative, or non-finite steps', () => {
    for (const step of [0, -2, NaN, Infinity]) expect(stepNumberValue('3', 1, { step })).toBe('4')
  })
})
