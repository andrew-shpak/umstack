import { expect, it } from 'vitest'
import { progressPercent } from '../progress.js'

it.each([
  [50, 0, 100, 50], [60, 20, 100, 50], [-10, 0, 100, 0], [150, 0, 100, 100],
  [50, 10, 10, 0], [50, 100, 0, 0], [NaN, 0, 100, 0], [Infinity, 0, 100, 100],
  [0, -Infinity, 100, 0], [50, 0, NaN, 0],
])('normalizes %s in [%s, %s] to native percent %s', (value, min, max, expected) => {
  expect(progressPercent(value, min, max)).toBe(expected)
})
