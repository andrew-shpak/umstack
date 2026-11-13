// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('provides visible keyboard focus independently of preflight and preserves native forced-color controls', () => {
  const css = readFileSync(new URL('../css/a11y.css', import.meta.url), 'utf8')
  const aggregate = readFileSync(new URL('../css/index.css', import.meta.url), 'utf8')
  expect(aggregate).toContain("@import './a11y.css'")
  expect(css).toContain(':focus-visible')
  expect(css).toContain('outline: 2px solid var(--um-focus, Highlight) !important')
  expect(css).toContain('.select-field-wrapper):has(:focus-visible)')
  expect(css).toContain('@media (forced-colors: active)')
  expect(css).toContain('appearance: auto')
  expect(css).toContain('clip-path: none')
})
