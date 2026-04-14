# Test Setup + CI Update

## Goal

Add unit tests (Vitest) and E2E tests (Playwright) to the library, and update CI to run both.

## Unit Tests — Vitest

**Location:** `packages/library/src/components/__tests__/`

**What we test:** Component logic — not DOM rendering. Each Remix 3 component is a plain function `(handle, props) => renderFn`. We call the function with a mock `Handle`, invoke the returned render closure, and assert on state changes and callback behavior.

**Mock Handle:** A minimal object with an `update` spy:

```ts
function createMockHandle() {
  return { update: vi.fn() }
}
```

**Counter tests:**
- Defaults to `count=0`, `step=1`
- Respects `initial` and `step` props
- Increment calls `handle.update()` and advances count
- Decrement calls `handle.update()` and reduces count

**Toggle tests:**
- Defaults to `active=false`
- Respects `defaultActive` prop
- Toggle flips state and calls `handle.update()`
- Calls `onToggle` callback with new state

**Config:** `packages/library/vitest.config.ts` — extends existing Vite config, no DOM environment needed since we test logic only.

**Root script:** `pnpm test` in root `package.json` runs `pnpm -r run test`.

## E2E Tests — Playwright

**Location:** `e2e/` at repo root, config at `playwright.config.ts`.

**Target:** The playground dev server, which already renders both components.

**Strategy:** Playwright starts the playground via `webServer` config, then tests interact with real rendered components in a Chromium browser.

**Counter E2E tests:**
- Renders with default value visible
- Increment button increases displayed count
- Decrement button decreases displayed count

**Toggle E2E tests:**
- Renders with default "Off" text
- Click toggles to "On"
- Click again toggles back to "Off"

**Root script:** `pnpm test:e2e` runs Playwright from the repo root.

## CI Update

Update `.github/workflows/ci.yml` to add two steps after the existing typecheck + build:

```yaml
- run: pnpm test
- run: pnpm exec playwright install --with-deps chromium
- run: pnpm test:e2e
```

E2E runs after build so the playground can be served. Playwright installs only Chromium to keep CI fast.

## Dependencies to Add

**packages/library:**
- `vitest` (latest) — dev dependency

**Root:**
- `@playwright/test` (latest) — dev dependency

## File Changes Summary

| File | Action |
|------|--------|
| `packages/library/package.json` | Add vitest devDep, add `test` script |
| `packages/library/vitest.config.ts` | Create — minimal Vitest config |
| `packages/library/src/components/__tests__/counter.test.ts` | Create — Counter unit tests |
| `packages/library/src/components/__tests__/toggle.test.ts` | Create — Toggle unit tests |
| `package.json` (root) | Add @playwright/test devDep, add `test` and `test:e2e` scripts |
| `playwright.config.ts` | Create — Playwright config with webServer |
| `e2e/counter.spec.ts` | Create — Counter E2E tests |
| `e2e/toggle.spec.ts` | Create — Toggle E2E tests |
| `.github/workflows/ci.yml` | Add test + e2e steps |
