# umstack

Read [AGENTS.md](AGENTS.md) and the relevant package's `AGENTS.md` first. This file summarizes workspace structure and key gotchas for Claude Code and must stay in parity with [AGENTS.md](AGENTS.md).

## Project Structure

pnpm workspace monorepo (see [docs/framework-support.md](docs/framework-support.md) for current peer baselines):

- `packages/core/` — `@umstack/core`: shared types, CSS, theme tokens, and framework-independent state/controllers (`@internationalized/date` runtime dep; zero framework deps)
- `packages/web/` — `@umstack/web`: light-DOM Web Components (`um-*` custom elements)
- `packages/react/` — `@umstack/react`: React 19 adapter (mixed native HTML and `um-*` wrappers; check [packages/react/AGENTS.md](packages/react/AGENTS.md))
- `packages/vue/` — `@umstack/vue`: Vue 3.5+ adapter (native HTML SFCs, `<script setup>`)
- `packages/angular/` — `@umstack/angular`: Angular 22 adapter (standalone signal components; mixed native HTML and `um-*` wrappers; `@angular/core` + `@angular/common` peers)
- `packages/solid/` — `@umstack/solid`: Solid 2 adapter (`solid-js` + `@solidjs/web`, `omit` rather than `splitProps`; mixed native HTML and `um-*` wrappers)
- `packages/remix/` — `@umstack/remix`: Remix 3 adapter (`@remix-run/component` `Handle<Props>`, zero-arg render closure, `mix={[on(...)]}`, `ref(...)`; never import React)
- `packages/svelte/` — `@umstack/svelte`: Svelte 5 adapter (native HTML, runes, `$bindable`, `$effect`)
- `packages/cli/` — `@umstack/cli`: copies the Remix `counter` and `toggle` starter templates
- `packages/mcp/` — `@umstack/mcp`: read-only MCP server and bundled component catalog ([packages/mcp/README.md](packages/mcp/README.md))
- `skills/` — distributable consumer skills (`umstack-components`, `umstack-remix`)
- `playground/` — interactive catalog and multi-framework demos (`pnpm dev`, port 3000)

## Architecture & CSS Pattern

- **Core** owns shared types, CSS (`@layer components` with `data-*` selectors and `--um-*` tokens), and reusable behavior/controllers (dialogs, collections, autocomplete, dates, pagination, checkbox groups, upload, toast timer, stepper, etc.).
- **Adapters** import `@umstack/core/css/<component>` and shared types/helpers from `@umstack/core`. Prefer native HTML controls ([docs/components/native-html.md](docs/components/native-html.md)), follow [docs/heroui-parity.md](docs/heroui-parity.md) for component scope, and match [docs/nextui-v2-styles.md](docs/nextui-v2-styles.md) for visual styles.
- Do not assume every adapter is fully native: React, Angular, and Solid still use `um-*` custom-element wrappers for some components (such as Button and Input). Always inspect the target component and its package `AGENTS.md`.

## Commands & Build Order

```sh
pnpm build                    # Build all packages + scripts/check-package-exports.mjs
pnpm typecheck                # Build @umstack/core first, then typecheck all packages
pnpm test                     # Run test scripts across all 11 workspace packages
pnpm docs:components --check  # Verify generated docs/components/<slug>/AGENTS.md guides
pnpm peers check              # Verify declared peer dependency ranges
pnpm dev                      # Start playground dev server (port 3000)
```

- Build `@umstack/core` first before running targeted adapter typechecks or builds (`vite build && tsgo -p tsconfig.build.json --emitDeclarationOnly && cp src/css/*.css dist/`).
- Build `@umstack/angular` before running `@umstack/angular` tests (they exercise `dist/`).
- Avoid concurrent `pnpm build` / `@umstack/core` builds in a shared checkout (`packages/core/dist/` collisions). In a symlinked-`node_modules` worktree, do not run `pnpm`; call `node_modules/.bin/<tool>` directly.
- Run `pnpm test:e2e` or browser automation **only when explicitly requested**.

## Key Gotchas

- `tsconfig.base.json` sets `jsxImportSource: "@remix-run/component"` — non-Remix packages override JSX settings in their own `tsconfig.json` (`@solidjs/web` for Solid 2, React JSX for React).
- Core CSS lives in `@layer components`, which has lower cascade priority than unlayered styles — consuming apps and playground resets must stay layered or scoped.
- Remix components use `@remix-run/component` (`Handle<Props>`, reading changing props from `handle.props`, binding events via `mix={[on(...)]}` and DOM access via `ref(...)`). Never import `react`/`react-dom` or React hooks.
- Boolean HTML attributes on custom-element wrappers: pass `value || undefined` in JSX or `condition ? '' : null` in Angular so absent booleans do not render `="false"`.
- Vue SFCs must explicitly import `computed`, `ref`, `watch` from `vue` in `<script setup>`, and typecheck with `vue-tsc`. Svelte uses `svelte-check --tsgo --fail-on-warnings`.
- Generated per-component guides live at `docs/components/<slug>/AGENTS.md`; edit examples in `scripts/component-examples/` and regenerate with `pnpm docs:components`.

## Testing, CI/CD & Workflow Rules

- Every workspace package (plus `node --test scripts/tests/*.test.mjs`) has automated tests. Keep tests high-signal and deterministic (no duplicate/smoke-only checks or real timer sleeps; clean up DOM in `afterEach`).
- Bug and regression fixes are **test-first** (failing test before the change, passing after) and open their report with a short **root-cause** paragraph (`file:line`, mechanism, and confirmation level).
- **CI** (`.github/workflows/ci.yml` + `.github/actions/verify/action.yml`) runs on Node 24 and 26: frozen strict-peer install, `pnpm peers check`, `scripts/tests`, `pnpm docs:components --check`, `pnpm build`, `pnpm typecheck`, `pnpm test`, and Playwright E2E. **CD** (`.github/workflows/publish.yml`) publishes `@umstack/*` packages on `v*` tags.
- Follow [AGENTS.md](AGENTS.md) for English replies, findings-before-dialog, Neon default agents, zsh quoting/arrays, secret and `~/.t3` boundaries, scoped dirty-tree commits, Conventional Commits (`type(scope): summary`), decision records in `docs/decisions/`, and omitting `Co-Authored-By` trailers.
