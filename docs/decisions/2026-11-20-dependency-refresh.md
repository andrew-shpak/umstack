# Refresh dependencies and review framework release standards

Date: 2026-11-20

## Decision

Move every direct dependency to its npm `latest` release except Solid 2, raise
the adapter peer minimums to the reviewed releases, and update pnpm from
12.18.0 to 12.21.0 (the `latest` tag; 12.22.0 is only tagged `next-12`).

| Package | From | To | Peer range |
| --- | --- | --- | --- |
| `@angular/*` (core, common, compiler, compiler-cli, platform-browser) | 22.2.6 | 22.3.0 | `^22.3.0` |
| `@remix-run/component` | 1.2.0 | 1.3.0 | `^1.3.0` |
| `vue` | 3.5.45 | 3.5.46 | `^3.5.46` |
| `svelte` / `@sveltejs/package` | 5.57.3 / 3.0.2 | 5.58.1 / 3.0.3 | `^5.58.1` |
| `solid-js` / `vite-plugin-solid` | 1.9.19 / 2.11.16 | 1.9.20 / 2.11.17 | `^1.9.20` |
| `vitest` / `jsdom` / `@playwright/test` | 5.1.0 / 31.0.0 / 1.65.0 | 5.1.1 / 31.0.1 / 1.65.1 | — |

React 19.3.1, Vite 8.3.8, vite-plugin-dts, vue-tsc, svelte-check, the Svelte and
Vue Vite plugins, `@types/*`, the MCP SDK, zod and `@internationalized/date` were
already current. The Node 24.15.0 floor still satisfies every new `engines` field.

TypeScript stays on the `@typescript/typescript6` 6.0.2 alias plus
`@typescript/native-preview` for `tsgo`: Angular compiler-cli 22.3.0 still peers
`typescript >=6.0 <6.1`, and svelte-check/`@sveltejs/package` peer TypeScript 6.

pnpm added exact-version `minimumReleaseAgeExclude` entries for the releases
published within the release-age window: `vue@3.5.46` and its nine `@vue/*`
3.5.46 packages, `svelte@5.58.1`, and `solid-js@1.9.20`. This follows the
2026-11-13 precedent. The entries stop having an effect once those versions age
past the window and can be pruned in a later refresh.

## Framework review

One agent per adapter read the primary changelog for its version delta and
reviewed the adapter source. Only React changed source; see
[React ref cleanup](2026-11-20-react-ref-cleanup.md).

- **Angular 22.3.0:** no deprecations; new template operators and `@defer`
  options are not needed. The new numeric-style-unit and `@for` checks pass.
  Pre-existing issues found during a full strict `ngc` compile, left for
  separate fixes: Tooltip and Popover use `*ngIf` without importing `NgIf`, so the
  arrow never renders; 13 older components declare an output that collides with
  their `model()`-generated `xChange` output (NG1054), hidden because the build
  compiles only the newer components with `ngc`; Tooltip reads inputs in its
  constructor, so `side`/`offset` ignore passed values.
- **Remix 1.3.0:** `on()`/`ref()` typings are byte-identical to 1.2.0. The
  release adds `rmx:navigation` pending events, quiescent viewport prefetch,
  hydration replay of pre-hydration edits, and selected-option server rendering.
  No adapter change is needed; [Remix integration](../components/remix.md)
  documents the consumer-visible behavior. The `on()` limitation noted in the
  root `CLAUDE.md` already did not apply in 1.2.
- **Vue 3.5.46:** bug fixes only, none in code paths the adapter uses; it
  already uses `useId` and `defineModel` where they fit.
- **Svelte 5.58.x:** dev metadata features and an experimental-async change
  the adapter does not use; no new warnings under `--fail-on-warnings`.
- **Solid 1.9.20:** `setTrustedTypesPolicy` and server `from()` changes only.
- **Web/core tooling:** jsdom 31.0.1 fixes invalid `tabindex` fallback and
  speeds up focus; the jsdom 31 visibility test doubles are still required.

## Solid 2 is deferred

`solid-js` 2.0.3 is npm `latest` (2.0.0 released 2026-11-17) with a stable
toolchain (`@solidjs/web` 2.0.3, `@solidjs/vite-plugin` 3.0.1). Migrating is a
separate major change, not a refresh: about 88 `splitProps` calls across 48
files move to `omit`, JSX types move to `@solidjs/web`, 12 effects need the split
compute/apply form, `createComputed` (Pagination focus) and `Context.Provider`
are removed, three contexts without defaults would throw for standalone items,
and every test needs `flush()` for batched writes. The playground's
`solid-js/store` usage must move at the same time. Because the compiled output
depends on runtime helpers, one build cannot serve both majors, so a
`^1.9 || ^2` peer range would be wrong. Solid stays on the maintained
`v1-latest` line until that migration is planned with a major version.

## Verification and limits

- Before the bump: `pnpm build`, `pnpm typecheck`, and `pnpm test` passed.
- After the bump: `pnpm install --strict-peer-dependencies`, `pnpm peers check`
  (no issues), and `pnpm outdated -r` (only `solid-js` 2.0.3, deferred above).
- Each adapter's package-scoped build, typecheck, and test passed with test
  counts unchanged except React (22 → 29).
- In a clean worktree of the committed tree: `pnpm install --frozen-lockfile
  --strict-peer-dependencies` and `pnpm peers check` passed; `pnpm build`
  (885 entry points), `pnpm typecheck`, and `pnpm test` passed (core 219, web
  704, remix 310, svelte 60, vue 59, solid 57, react 29, angular 16, mcp 14,
  cli 11, playground 10).
- `pnpm audit` and `pnpm audit --prod` report no known vulnerabilities; the
  development-only `deepmerge` advisory recorded on 2026-11-13 no longer appears.
- pnpm 12.22.0 (tagged `next-12`, not `latest`) fixes a case where changing the
  default or a scoped registry could skip `minimumReleaseAge` checks. This
  workspace uses no custom registry, so 12.21.0 is kept under the `latest` policy.
- No browser or E2E run was requested. Remix hydration replay, prefetch timing,
  and Playwright 1.65.1 (which bundles a newer Chromium) are not exercised.
