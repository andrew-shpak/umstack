# Refresh dependencies, CI pins, and review upstream changelogs

Date: 2026-12-13

## Decision

Move every outdated direct workspace dependency to its npm `latest` stable
release, align adapter peer minimums and `playground` runtimes, refresh
`packageManager` from `pnpm@12.21.0` to `pnpm@12.29.0`, update transitive
`cross-spawn` to `7.1.2` to clear the remaining `pnpm audit` advisories, and
refresh SHA-pinned GitHub Actions in `.github/actions/setup/action.yml`.

### Upgraded packages and pins

| Package / Pin | From | To | Peer range |
| --- | --- | --- | --- |
| `pnpm` (`packageManager`) | `12.21.0` | `12.29.0` | — |
| `@angular/*` (`common`, `compiler`, `compiler-cli`, `core`, `platform-browser`) | `22.3.0` | `22.3.3` | `^22.3.3` |
| `@axe-core/playwright` | `4.14.0` | `4.14.1` | — |
| `@modelcontextprotocol/server`, `@modelcontextprotocol/client` | `2.4.0` | `2.5.0` | — |
| `@playwright/test` | `1.65.1` | `1.66.0` | — |
| `@remix-run/component` | `1.3.0` | `1.4.0` | `^1.4.0` |
| `solid-js`, `@solidjs/web` | `2.0.3` | `2.0.5` | `^2.0.5` |
| `svelte` | `5.59.1` | `5.61.0` | `^5.61.0` |
| `@sveltejs/vite-plugin-svelte` | `7.3.1` | `7.3.3` | — |
| `svelte-check` | `4.7.8` | `4.8.0` | — |
| `@types/node` | `26.6.6` | `26.6.12` | — |
| `@types/react` | `19.3.0` | `19.3.3` | — |
| `@vitejs/plugin-vue` | `6.0.11` | `6.1.1` | — |
| `vue` | `3.5.46` | `3.5.47` | `^3.5.47` |
| `vue-tsc` | `3.3.14` | `3.4.1` | — |
| `jsdom` | `31.0.1` | `31.3.0` | — |
| `vite` | `8.3.8` | `8.4.2` | — |
| `vitest` | `5.1.1` | `5.1.2` | — |
| `cross-spawn` (transitive via `@modelcontextprotocol/client`) | `7.0.6` | `7.1.2` | — |
| `actions/setup-node` (`.github/actions/setup/action.yml`) | `949feb24…` (`v7.1.0`) | `8fccf151…` (`v7.2.0`) | — |
| `pnpm/action-setup` (`.github/actions/setup/action.yml`) | `f53f5227…` (`v6.1.0`) | `73e46992…` (`v6.1.1`) | — |

Already current: `react`/`react-dom` (`19.3.1`), `@types/react-dom` (`19.3.0`),
`@internationalized/date` (`3.12.4`), `@solidjs/vite-plugin` (`3.0.1`),
`@sveltejs/package` (`3.0.3`), `@typescript/native-preview`
(`7.0.0-dev.20260707.2`), `vite-plugin-dts` (`5.1.2`), `zod` (`4.6.7`),
`actions/checkout` (`v7.0.1`), and `actions/upload-artifact` (`v7.0.2`).

### Held packages and supply-chain exclusions

- **`typescript` stays on `npm:@typescript/typescript6@^6.0.2`** (while
  `typescript` `7.0.2` is npm `latest`): `@angular/compiler-cli@22.3.3` still
  declares `peerDependencies.typescript: ">=6.0 <6.1"` and
  `@sveltejs/package@3.0.3` declares `peerDependencies.typescript: "^6.0.0"`.
  Native checking continues via `@typescript/native-preview` (`tsgo`).
- **`pnpm-workspace.yaml` `minimumReleaseAgeExclude`**: pruned the 12 stale
  2026-11-20 entries and retained the 3 exact-version entries pnpm added for
  releases published inside the release-age window (`jsdom@31.3.0`,
  `svelte@5.61.0`, `whatwg-url@17.3.2`).

## Changelog review: adopted vs. skipped

### Adopted

1. **`@modelcontextprotocol/server` 2.5.0 — custom `logger` option (`#2370`)**:
   - `McpServer` previously logged SDK diagnostics to `console`, where
     `console.debug` writes to `stdout` in Node.js and can corrupt JSON-RPC
     stdio framing.
   - `packages/mcp/src/server.ts` now exports `stderrLogger`,
     `CreateServerOptions`, and `SdkLogger`, defaults `McpServer` to
     `stderrLogger` (routing `debug` and `warn` to `console.error`), and lets
     programmatic callers pass `createServer(catalog, { logger })`.
   - Covered in `packages/mcp/test/server.test.ts` and
     `packages/mcp/test/consumer.mts`.
2. **`solid-js` 2.0.5 — clean untracked constructor snapshot in `CopyButton`**:
   - Solid 2 diagnostics surfaced `[STRICT_READ_UNTRACKED]` warnings when
     `CopyButton` passed reactive merged props into `new CopyController(...)`
     outside a tracking scope (even though `createEffect` already tracks
     `[p.text, p.disabled]` for updates).
   - Wrapped `new CopyController(...)` in `untrack(...)` in
     `packages/solid/src/copy-button.tsx` and added a regression test in
     `packages/solid/tests/copy-button.test.tsx`.
3. **`jsdom` 31.3.0 — `RenderingScheduler` focus-fixup frame in Remix tooltip
   disposal test**:
   - `jsdom` 31.1+ schedules an internal ~16.67 ms `RenderingScheduler`
     focus-fixup timer on DOM attribute mutations while an element is focused.
   - Updated `packages/remix/src/__tests__/overlay.test.tsx` to assert directly
     that `Tooltip` cancels its exact `requestAnimationFrame` handle on
     `root.dispose()` and leaves zero timers after draining the 16.67 ms
     focus-fixup frame (before any 1000 ms `closeDelay` timer could fire).

### Skipped

- **`@remix-run/component` 1.4.0 `Portal`**: all Remix overlays (`Modal`,
  `Drawer`, `AlertDialog`, `Popover`, `Tooltip`, `ToastRegion`) already render
  via native `<dialog>` or `popover` top-layer elements per
  `docs/components/native-html.md`.
- **`@modelcontextprotocol/server` 2.5.0 `extensions`, `openTelemetry`, and
  `outputSchema`/`ToolCallback`**: `extensions` and OTel span/attribute names
  are experimental, `@umstack/mcp` is a local read-only stdio catalog server
  with no OTel SDK, and `list_components`/`list_guides` return JSON arrays
  (whereas MCP `outputSchema` requires object roots).
- **`svelte` 5.61.0 `$state.eager(...)` / `svelte-check` 4.8.0 TS 7.1**: no
  Svelte adapter `$effect` teardown reads reactive state that needs
  `$state.eager`, and the workspace remains on TS 6 + `tsgo` due to Angular
  and `@sveltejs/package` peer ranges.
- **`vite` 8.4.x `dev.sourcemap.css` and `server.fs.strict: 'extended'`**: no
  package uses `css.devSourcemap`, and `playground` aliases
  `../packages/core/src/css/` cleanly under default strict mode.
- **`@playwright/test` 1.66.0 conditional retries / `retryStrategy: 'deferred'`
  / `testProject.webServer` / `locateOnlyVisible`**: single-project local
  Chromium suite does not need conditional retry rules or per-project web
  servers, and E2E runs remain out of scope unless explicitly requested.
- **`jsdom` 31.1–31.3 native `window.matchMedia()` / `ToggleEvent` / exclusive
  `<details name>`**: media-query unit tests intentionally stub `matchMedia` to
  drive synthetic `change` events and missing-API fallbacks, and jsdom still
  lacks the Popover API.
- **Patch-only updates** (`@angular/*` 22.3.3, `vue` 3.5.47, `vue-tsc` 3.4.1,
  `@vitejs/plugin-vue` 6.1.1, `@sveltejs/vite-plugin-svelte` 7.3.3, `vitest`
  5.1.2, `@axe-core/playwright` 4.14.1, `@types/node` 26.6.12, `@types/react`
  19.3.3, `pnpm` 12.29.0, `actions/setup-node` v7.2.0, `pnpm/action-setup`
  v6.1.1): adopted automatically for upstream security, compiler, and
  performance fixes without requiring source changes.

## Verification and limits

- `pnpm install --frozen-lockfile --strict-peer-dependencies`: passed.
- `pnpm outdated -r`: passed (0 outdated packages).
- `pnpm peers check`: passed (`No peer dependency issues found`).
- `pnpm audit` and `pnpm audit --prod`: passed (`No known vulnerabilities found`).
- `node --test scripts/tests/*.test.mjs`: passed (20/20).
- `pnpm docs:components --check`: passed (100 component guides across 7 frameworks).
- `pnpm build`: passed across all 11 workspace packages and export verification.
- `pnpm typecheck`: passed across all workspace packages.
- `pnpm test`: passed across all 11 workspace packages (`@umstack/mcp` 16,
  `@umstack/solid` 86, `@umstack/remix` 322, plus all other packages).
- **Not run:** `pnpm test:e2e` / Playwright browser tests (not requested;
  Chromium layout, Playwright 1.66.0 runner, and axe-core 4.14.1 browser scans
  remain unexercised here).
