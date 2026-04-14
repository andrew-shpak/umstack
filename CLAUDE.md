# library

A component library for Remix 3, built with Vite+ and tsgo.

## Project Structure

This is a pnpm workspace monorepo:

- `packages/library/` — the publishable npm package
- `playground/` — dev site with component examples and API docs

## Tech Stack

- **Remix 3** (alpha) — Preact-fork based framework, NOT React
- **Vite 8** — build tooling in library mode (uses Rolldown, not Rollup)
- **tsgo** (`@typescript/native-preview`) — Go-native TypeScript compiler, replaces `tsc`
- **pnpm** — package manager with workspace support

## Remix 3 Component Pattern

Components use the imperative Remix 3 model, NOT React hooks:

```tsx
import { on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'

function MyComponent(handle: Handle, props: MyProps) {
  let state = props.initial ?? 0
  return () => (
    <button mix={[on('click', () => { state++; handle.update() })]}>
      {state}
    </button>
  )
}
```

Key differences from React:
- `handle.update()` instead of `useState` setter
- `mix={[on('event', handler)]}` instead of `onClick={handler}`
- Components return a render function (closure), not JSX directly
- Import from `@remix-run/component`, not `react`

## Commands

```bash
pnpm build        # Build all packages
pnpm dev          # Start playground dev server
pnpm typecheck    # Type-check all packages
pnpm test         # Run unit tests (Vitest)
pnpm test:e2e     # Run E2E tests (Playwright)
```

## CI/CD

- **CI** (`.github/workflows/ci.yml`): Runs on push to main and all PRs — typecheck + build + test + e2e
- **CD** (`.github/workflows/publish.yml`): Publishes to npm on `v*` tags. Requires `NPM_TOKEN` secret.

## Dependencies

- Use individual `@remix-run/*` packages as peer deps, not the `remix` meta-package
- Currently the library depends on `@remix-run/component` only
- `jsxImportSource` is set to `@remix-run/component` in tsconfig

## Publishing

```bash
git tag v0.1.0
git push --tags
```

This triggers the CD workflow which publishes `library` to npm.

## Testing

- **Unit tests** (Vitest): `packages/library/src/components/__tests__/` — test component logic via mock `Handle`, no DOM
- **E2E tests** (Playwright): `e2e/` at repo root — test against playground dev server
- Playground uses hash routing (`#counter`, `#toggle`) and renders previews into `.preview__mount`
- Unit test components by calling the function with a mock handle and asserting on state/callbacks
