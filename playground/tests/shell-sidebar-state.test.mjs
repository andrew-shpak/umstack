import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

function moduleUrl(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  return `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
}

const { SidebarState } = await import(moduleUrl('../src/shell-sidebar-state.ts'))

test('preserves collapsed categories across filtering and navigation state updates', () => {
  const state = new SidebarState()
  assert.equal(state.isCollapsed('Forms'), false)

  assert.equal(state.toggleCategory('Forms'), true)
  assert.equal(state.isCollapsed('Forms'), true)

  // Active search temporarily expands categories without mutating collapsed state.
  state.query = 'input'
  assert.equal(state.isCollapsed('Forms'), false)
  assert.equal(state.collapsedCategories.has('Forms'), true)

  // Clearing search restores collapsed categories.
  state.query = ''
  assert.equal(state.isCollapsed('Forms'), true)

  // Toggling again expands the category permanently.
  assert.equal(state.toggleCategory('Forms'), false)
  assert.equal(state.isCollapsed('Forms'), false)
})

test('preserves sidebar scroll position and query across rebuilds', () => {
  const state = new SidebarState({ collapsed: ['Overlay'], query: 'modal', scrollTop: 180 })
  assert.equal(state.collapsedCategories.has('Overlay'), true)
  assert.equal(state.query, 'modal')
  assert.equal(state.scrollTop, 180)
  assert.equal(state.isCollapsed('Overlay'), false)
  state.query = ''
  assert.equal(state.isCollapsed('Overlay'), true)
})
