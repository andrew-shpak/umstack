# Test Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add unit tests (Vitest) and E2E tests (Playwright) to the library, and update CI to run both.

**Architecture:** Unit tests live in `packages/library/` and test component logic by calling component functions with a mock `Handle` — no DOM needed. E2E tests live at the repo root in `e2e/` and run Playwright against the playground dev server (port 3000) to verify real rendered components. CI adds test and e2e steps after the existing typecheck + build.

**Tech Stack:** Vitest 4.1.x, Playwright 1.59.x, pnpm workspace

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `packages/library/package.json` | Modify | Add `vitest` devDep + `test` script |
| `packages/library/vitest.config.ts` | Create | Vitest config for library unit tests |
| `packages/library/src/components/__tests__/counter.test.ts` | Create | Counter unit tests |
| `packages/library/src/components/__tests__/toggle.test.ts` | Create | Toggle unit tests |
| `package.json` (root) | Modify | Add `@playwright/test` devDep + `test`/`test:e2e` scripts |
| `playwright.config.ts` | Create | Playwright config with webServer pointing to playground |
| `e2e/counter.spec.ts` | Create | Counter E2E tests |
| `e2e/toggle.spec.ts` | Create | Toggle E2E tests |
| `.github/workflows/ci.yml` | Modify | Add test + playwright install + e2e steps |

---

### Task 1: Install Vitest and configure for library package

**Files:**
- Modify: `packages/library/package.json`
- Create: `packages/library/vitest.config.ts`

- [ ] **Step 1: Add vitest to library devDependencies**

```bash
cd packages/library && pnpm add -D vitest
```

- [ ] **Step 2: Add test script to library package.json**

In `packages/library/package.json`, add to `"scripts"`:

```json
"test": "vitest run"
```

- [ ] **Step 3: Create vitest.config.ts**

Create `packages/library/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/__tests__/**/*.test.ts'],
  },
})
```

This is intentionally minimal — no DOM environment, no JSX transform. We're testing pure logic.

- [ ] **Step 4: Verify vitest runs (no tests yet)**

```bash
cd packages/library && pnpm test
```

Expected: Vitest runs and reports "no test files found" or similar — confirms config works.

- [ ] **Step 5: Commit**

```bash
git add packages/library/package.json packages/library/vitest.config.ts pnpm-lock.yaml
git commit -m "chore: add vitest to library package"
```

---

### Task 2: Write Counter unit tests

**Files:**
- Create: `packages/library/src/components/__tests__/counter.test.ts`

Context: `Counter` at `packages/library/src/components/counter.tsx` is a function `(handle: Handle, props: CounterProps) => () => JSX`. It uses `handle.update()` to trigger re-renders. `CounterProps` has optional `initial` (default 0) and `step` (default 1).

- [ ] **Step 1: Write Counter test file**

Create `packages/library/src/components/__tests__/counter.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest'
import { Counter } from '../counter'
import type { Handle } from '@remix-run/component'

function createMockHandle(): Handle {
  return { update: vi.fn() } as unknown as Handle
}

describe('Counter', () => {
  it('defaults to count=0 and step=1', () => {
    let handle = createMockHandle()
    let render = Counter(handle, {})
    let vnode = render()

    // The render closure captures count=0 in scope
    // We verify by checking the vnode tree contains "0"
    expect(JSON.stringify(vnode)).toContain('0')
  })

  it('respects initial and step props', () => {
    let handle = createMockHandle()
    let render = Counter(handle, { initial: 10, step: 5 })
    let vnode = render()

    expect(JSON.stringify(vnode)).toContain('10')
  })

  it('increments by step and calls handle.update', () => {
    let handle = createMockHandle()
    let render = Counter(handle, { initial: 0, step: 3 })

    // First render to get the vnode tree
    let vnode = render()

    // Extract the increment handler from the mix array on the first button
    // The JSX structure is: <div> <span>{count}</span> <button mix={[on('click', handler)]}>+</button> ... </div>
    let children = vnode.props.children
    let incrementButton = children[1]
    let mixArray = incrementButton.props.mix
    let clickHandler = mixArray[0]

    // Invoke the click handler (on() returns a directive, we need to simulate the event)
    // Since on() wraps the callback, we call it to trigger the state change
    clickHandler.handler()

    expect(handle.update).toHaveBeenCalledTimes(1)

    // Re-render to see updated count
    let vnode2 = render()
    expect(JSON.stringify(vnode2)).toContain('3')
  })

  it('decrements by step and calls handle.update', () => {
    let handle = createMockHandle()
    let render = Counter(handle, { initial: 10, step: 2 })

    let vnode = render()
    let children = vnode.props.children
    let decrementButton = children[2]
    let mixArray = decrementButton.props.mix
    clickHandler = mixArray[0]

    clickHandler.handler()

    expect(handle.update).toHaveBeenCalledTimes(1)

    let vnode2 = render()
    expect(JSON.stringify(vnode2)).toContain('8')
  })
})
```

- [ ] **Step 2: Run tests — expect some failures to discover vnode structure**

```bash
cd packages/library && pnpm test
```

The vnode shape from `@remix-run/component` JSX may differ from what we assumed. Read the error output to understand the actual structure and adjust assertions. The key things that might need adjusting:
- How `on()` wraps the click handler (the `.handler` property name)
- How children are structured in the vnode (may be nested differently)
- How to extract the click callback from the mix directive

- [ ] **Step 3: Fix tests based on actual vnode/on() structure**

Adjust property access paths based on what Step 2 revealed. The test logic stays the same — only the property traversal changes.

- [ ] **Step 4: Run tests — all pass**

```bash
cd packages/library && pnpm test
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add packages/library/src/components/__tests__/counter.test.ts
git commit -m "test: add Counter unit tests"
```

---

### Task 3: Write Toggle unit tests

**Files:**
- Create: `packages/library/src/components/__tests__/toggle.test.ts`

Context: `Toggle` at `packages/library/src/components/toggle.tsx` is a function `(handle: Handle, props: ToggleProps) => () => JSX`. `ToggleProps` has optional `defaultActive` (default false) and `onToggle` callback.

- [ ] **Step 1: Write Toggle test file**

Create `packages/library/src/components/__tests__/toggle.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest'
import { Toggle } from '../toggle'
import type { Handle } from '@remix-run/component'

function createMockHandle(): Handle {
  return { update: vi.fn() } as unknown as Handle
}

describe('Toggle', () => {
  it('defaults to inactive (Off)', () => {
    let handle = createMockHandle()
    let render = Toggle(handle, {})
    let vnode = render()

    expect(JSON.stringify(vnode)).toContain('Off')
  })

  it('respects defaultActive prop', () => {
    let handle = createMockHandle()
    let render = Toggle(handle, { defaultActive: true })
    let vnode = render()

    expect(JSON.stringify(vnode)).toContain('On')
  })

  it('toggles state and calls handle.update on click', () => {
    let handle = createMockHandle()
    let render = Toggle(handle, {})

    let vnode = render()
    expect(JSON.stringify(vnode)).toContain('Off')

    // Extract click handler from mix array on the button
    // Structure: <button mix={[on('click', handler)]}>{active ? 'On' : 'Off'}</button>
    let mixArray = vnode.props.mix
    let clickHandler = mixArray[0]
    clickHandler.handler()

    expect(handle.update).toHaveBeenCalledTimes(1)

    let vnode2 = render()
    expect(JSON.stringify(vnode2)).toContain('On')
  })

  it('calls onToggle callback with new state', () => {
    let handle = createMockHandle()
    let onToggle = vi.fn()
    let render = Toggle(handle, { onToggle })

    let vnode = render()
    let mixArray = vnode.props.mix
    let clickHandler = mixArray[0]
    clickHandler.handler()

    expect(onToggle).toHaveBeenCalledWith(true)

    // Toggle again
    clickHandler.handler()
    expect(onToggle).toHaveBeenCalledWith(false)
  })
})
```

- [ ] **Step 2: Run tests**

```bash
cd packages/library && pnpm test
```

Adjust property access based on learnings from Task 2 (the on() directive structure).

- [ ] **Step 3: Fix tests if needed based on vnode structure**

Apply the same structural fixes discovered in Task 2 Step 3.

- [ ] **Step 4: Run tests — all pass**

```bash
cd packages/library && pnpm test
```

Expected: All Counter + Toggle tests pass (8 total).

- [ ] **Step 5: Commit**

```bash
git add packages/library/src/components/__tests__/toggle.test.ts
git commit -m "test: add Toggle unit tests"
```

---

### Task 4: Add root test script

**Files:**
- Modify: `package.json` (root)

- [ ] **Step 1: Add test script to root package.json**

In root `package.json`, add to `"scripts"`:

```json
"test": "pnpm -r run test"
```

- [ ] **Step 2: Verify root test command works**

```bash
pnpm test
```

Expected: Runs all unit tests across workspace. All 8 pass.

- [ ] **Step 3: Commit**

```bash
git add package.json
git commit -m "chore: add root test script"
```

---

### Task 5: Install Playwright and configure

**Files:**
- Modify: `package.json` (root)
- Create: `playwright.config.ts`

- [ ] **Step 1: Add @playwright/test to root devDependencies**

```bash
pnpm add -D -w @playwright/test
```

- [ ] **Step 2: Install Playwright browsers (Chromium only)**

```bash
pnpm exec playwright install chromium
```

- [ ] **Step 3: Add test:e2e script to root package.json**

In root `package.json`, add to `"scripts"`:

```json
"test:e2e": "playwright test"
```

- [ ] **Step 4: Create playwright.config.ts**

Create `playwright.config.ts` at repo root:

```ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
```

Key config choices:
- `webServer.command: 'pnpm dev'` starts the playground automatically
- `baseURL` is `http://localhost:3000` matching playground's vite config
- Only Chromium to keep CI fast
- `forbidOnly` prevents `.only` from slipping into CI
- `retries: 2` in CI for flake tolerance

- [ ] **Step 5: Commit**

```bash
git add package.json playwright.config.ts pnpm-lock.yaml
git commit -m "chore: add playwright and e2e config"
```

---

### Task 6: Write Counter E2E tests

**Files:**
- Create: `e2e/counter.spec.ts`

Context: The playground renders at `http://localhost:3000`. Navigating to `/#counter` shows the Counter component page. The live preview is rendered inside `.preview__mount`. The Counter component renders a `<div>` with a `<span>` (count value) and two `<button>` elements (`+` and `-`).

- [ ] **Step 1: Create e2e directory**

```bash
mkdir -p e2e
```

- [ ] **Step 2: Write Counter E2E test file**

Create `e2e/counter.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test.describe('Counter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#counter')
    await page.waitForSelector('.preview__mount')
  })

  test('renders with default count of 0', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    await expect(preview.locator('span')).toHaveText('0')
  })

  test('increments count when + is clicked', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    await preview.locator('button', { hasText: '+' }).click()
    await expect(preview.locator('span')).toHaveText('1')
  })

  test('decrements count when - is clicked', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    await preview.locator('button', { hasText: '-' }).click()
    await expect(preview.locator('span')).toHaveText('-1')
  })

  test('increments and decrements correctly across multiple clicks', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    let plus = preview.locator('button', { hasText: '+' })
    let minus = preview.locator('button', { hasText: '-' })

    await plus.click()
    await plus.click()
    await plus.click()
    await expect(preview.locator('span')).toHaveText('3')

    await minus.click()
    await expect(preview.locator('span')).toHaveText('2')
  })
})
```

- [ ] **Step 3: Run E2E tests**

```bash
pnpm test:e2e
```

Expected: Playwright starts the playground, opens Chromium, all 4 Counter tests pass. If selectors don't match, inspect the actual DOM structure and adjust.

- [ ] **Step 4: Fix selectors if needed**

If the preview mount renders differently than expected (e.g., the `<span>` is wrapped or the buttons have different text), adjust locators based on the actual DOM.

- [ ] **Step 5: Commit**

```bash
git add e2e/counter.spec.ts
git commit -m "test: add Counter E2E tests"
```

---

### Task 7: Write Toggle E2E tests

**Files:**
- Create: `e2e/toggle.spec.ts`

Context: Navigating to `/#toggle` shows the Toggle component page. The live preview renders a `<button>` that shows "Off" initially and toggles to "On" on click.

- [ ] **Step 1: Write Toggle E2E test file**

Create `e2e/toggle.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test.describe('Toggle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#toggle')
    await page.waitForSelector('.preview__mount')
  })

  test('renders with default Off state', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    await expect(preview.locator('button')).toHaveText('Off')
  })

  test('toggles to On when clicked', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    let button = preview.locator('button')

    await button.click()
    await expect(button).toHaveText('On')
  })

  test('toggles back to Off when clicked twice', async ({ page }) => {
    let preview = page.locator('.preview__mount')
    let button = preview.locator('button')

    await button.click()
    await expect(button).toHaveText('On')

    await button.click()
    await expect(button).toHaveText('Off')
  })
})
```

- [ ] **Step 2: Run E2E tests**

```bash
pnpm test:e2e
```

Expected: All 7 E2E tests pass (4 Counter + 3 Toggle).

- [ ] **Step 3: Commit**

```bash
git add e2e/toggle.spec.ts
git commit -m "test: add Toggle E2E tests"
```

---

### Task 8: Update CI workflow

**Files:**
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Update ci.yml to add test and e2e steps**

Replace the contents of `.github/workflows/ci.yml` with:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      - run: pnpm typecheck

      - run: pnpm build

      - run: pnpm test

      - run: pnpm exec playwright install --with-deps chromium

      - run: pnpm test:e2e
```

Changes from existing:
- Added `pnpm test` after build
- Added `pnpm exec playwright install --with-deps chromium` (installs browser + OS deps on ubuntu)
- Added `pnpm test:e2e` as the final step

- [ ] **Step 2: Verify the YAML is valid**

```bash
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml'))" 2>/dev/null || echo "install pyyaml or check manually"
```

Or just visually verify indentation is correct.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add unit test and e2e test steps"
```

---

### Task 9: Final verification

- [ ] **Step 1: Run all unit tests from root**

```bash
pnpm test
```

Expected: All 8 unit tests pass.

- [ ] **Step 2: Run all E2E tests**

```bash
pnpm test:e2e
```

Expected: All 7 E2E tests pass.

- [ ] **Step 3: Run full CI pipeline locally**

```bash
pnpm typecheck && pnpm build && pnpm test && pnpm test:e2e
```

Expected: All steps succeed, matching what CI will run.
