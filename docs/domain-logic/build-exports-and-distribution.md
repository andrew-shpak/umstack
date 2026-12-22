# Build, Exports, CI & Distribution

> **Back to atlas:** [README.md](README.md) · **Scope:** Root workspace, `scripts/`,
> `packages/{cli,mcp}/`, `skills/`, `playground/`, `.github/` · **Verified at HEAD:** `d2494ac`
> (`2026-12-22`)

## Workspace Topology & Compiler Toolchain

- **Package manager & runtime:** `pnpm@12.29.0`, `engines.node >= 24.15.0`
  (`package.json:8,22-24`), workspace globs `packages/*` + `playground`
  (`pnpm-workspace.yaml:1-6`), with `minimumReleaseAgeExclude` pinning 3 newly published
  releases (`jsdom@31.3.0`, `svelte@5.61.0`, `whatwg-url@17.3.2`).
- **Dual TypeScript toolchain
  ([2026-12-13-dependency-refresh.md](../decisions/2026-12-13-dependency-refresh.md)):**
  - `tsgo` (`@typescript/native-preview`) runs fast typechecking and declaration emit across
    `core`, `web`, `remix`, `react`, `solid`, `angular`, `cli`, `mcp`, and `playground`.
  - `typescript` stays aliased to `npm:@typescript/typescript6@^6.0.2` because
    `@angular/compiler-cli@22.3.3` (`>=6.0 <6.1`) and `@sveltejs/package@3.0.3` (`^6.0.0`)
    reject TS 7.
  - Framework compilers stay intact: `vue-tsc` (Vue), `svelte-check --tsgo --fail-on-warnings` +
    `svelte-package` (Svelte), `ngc -p tsconfig.build.json` partial mode + Vite (Angular).
- **Build ordering & shared checkout constraint:**
  - `pnpm typecheck` (`package.json:14`) builds `@umstack/core` first so generated `dist/`
    exports and `.d.ts` files exist for adapters.
  - `@umstack/angular` tests import compiled `dist/` (`packages/angular/AGENTS.md:42`); rebuild
    Angular before testing it.
  - Avoid concurrent `@umstack/core` builds in a shared checkout (`packages/core/dist/`
    collisions). In linked worktrees sharing symlinked `node_modules`, call
    `node_modules/.bin/<tool>` directly instead of `pnpm`.

## Per-Package Build & Typecheck Matrix

| Package | Build Pipeline | Typecheck Command | Declaration Output |
| --- | --- | --- | --- |
| `@umstack/core` | `vite build && tsgo -p tsconfig.build.json --emitDeclarationOnly && cp src/css/*.css dist/` (`packages/core/package.json:98`) | `tsgo --noEmit` | `tsgo` + `vite-plugin-dts` |
| `@umstack/web`, `@umstack/remix` | `vite build && tsgo -p tsconfig.build.json --emitDeclarationOnly` | `tsgo --noEmit` | `tsgo` |
| `@umstack/react`, `@umstack/solid` | `tsgo --noEmit && vite build` | `tsgo --noEmit` (Solid also checks `tsconfig.test.json`) | `vite-plugin-dts` |
| `@umstack/vue` | `vue-tsc --noEmit && vite build` | `vue-tsc --noEmit -p tsconfig.test.json` | `vite-plugin-dts` |
| `@umstack/svelte` | `svelte-package -i src -o dist` (`packages/svelte/package.json:295`) | `svelte-check --tsgo --tsconfig ./tsconfig.test.json --fail-on-warnings` | `svelte-package` |
| `@umstack/angular` | `ngc -p tsconfig.build.json && vite build && node scripts/copy-compiled-types.mjs` (`packages/angular/package.json:276`) | `tsgo --noEmit` | `ngc` partial `.d.ts` copied from `.angular-build/` |
| `library-cli` | `vite build && tsgo --emitDeclarationOnly` (`packages/cli/package.json:14`) | `tsgo --noEmit` | `tsgo` |
| `@umstack/mcp` | `vite build && tsgo --emitDeclarationOnly && node --experimental-strip-types scripts/generate-catalog.ts` (`packages/mcp/package.json:24`) | `tsgo -p tsconfig.check.json --noEmit` | `tsgo` + consumer `NodeNext` check in `test` |
| `playground` | `pnpm typecheck && vite build` (`playground/package.json:7`) | `tsgo --noEmit && svelte-check --tsgo --tsconfig ./tsconfig.json --fail-on-warnings` | None (app bundle) |

## Export, Guide & Release Verification Gates

| Script / Action | Code Anchor | Contract Enforced |
| --- | --- | --- |
| `scripts/workspace-packages.mjs` | `scripts/workspace-packages.mjs:4-18` | Shared package discovery across `packages/*`; skips non-package dirs, throws on malformed `package.json`. |
| `scripts/check-package-exports.mjs` | `scripts/check-package-exports.mjs:6-24` | Runs at end of `pnpm build` (`package.json:10`). Verifies every `./`-prefixed `exports` target and every unprefixed `main`, `module`, `types`, `svelte`, `bin` path resolves to an existing **file** on disk (**957 entry targets** across the 10 public packages; [2026-12-02-verify-package-entry-files.md](../decisions/2026-12-02-verify-package-entry-files.md)). |
| `scripts/generate-component-guides.mjs` + `scripts/component-exports.ts` | `scripts/generate-component-guides.mjs:19-120`, `scripts/component-exports.ts:34-54` | Parses all 7 adapter `src/index.ts` barrels as plain text (supporting wildcard barrels), checks 100% coverage against `scripts/component-examples/*.mjs`, and verifies that one `docs/components/<slug>/AGENTS.md` per component (100 on disk) matches generated output (`pnpm docs:components --check`). The check fails at this HEAD (`DRIFT-06`). |
| `scripts/check-release.mjs` | `scripts/check-release.mjs:9-26` | Validates `vMAJOR.MINOR.PATCH[-prerelease]` tag (rejects build metadata / leading zeros), requires all **10** non-private packages to share that exact version (lockstep versioning), and outputs `dist-tag` (`latest` for stable, `next` for prerelease). |
| `scripts/prepare-nightly.mjs` | `scripts/prepare-nightly.mjs:11-87` | Plans & rewrites disposable CI checkout manifests to `<base>-nightly.<UTC YYYYMMDDHHmmss>.<runId>.<attempt>`, rewriting internal `workspace:*` specs to `workspace:<version>` so published nightlies pin matching internal versions without touching Git or the lockfile. |

## CI/CD & Publishing Pipelines

All workflows share `.github/actions/setup` (SHA-pinned `actions/setup-node` +
`pnpm/action-setup`) and `.github/actions/verify/action.yml:1-40` (order:
`scripts/tests/*.test.mjs` → `pnpm docs:components --check` → `pnpm build` → `pnpm typecheck` →
`pnpm test` → Playwright Chromium `pnpm test:e2e`, uploading `playwright-report/` +
`test-results/` for 7 days):

- **CI (`.github/workflows/ci.yml:1-40`):** Push to `main` and PRs; matrix on Node `24` (engine
  floor) and `26` (current LTS); `pnpm install --frozen-lockfile --strict-peer-dependencies`,
  `pnpm peers check`, then `verify`.
- **Tagged Publish (`.github/workflows/publish.yml:1-43`):** `v*` tags; serialized under
  `concurrency.group: npm-publish` (`queue: max`); runs `check-release.mjs` before
  install/verify, then publishes `./packages/**` with `--access public --tag "$NPM_DIST_TAG"`
  using `secrets.NPM_TOKEN` supplied only to the publish step.
- **Nightly Builds (`.github/workflows/nightly.yml:1-69`):** Daily `02:17 UTC` cron +
  `workflow_dispatch` on default branch only; shares `npm-publish` concurrency group; installs
  frozen lockfile, runs `prepare-nightly.mjs`, runs full `verify`, packs tarballs into 14-day
  artifact `umstack-nightly-<version>`, then publishes under `--tag nightly`.

## Consumer Tooling: `@umstack/mcp`, `skills/`, `library-cli`, `playground`

### `@umstack/mcp` + Distributable Agent Skills
- **Static catalog build (`packages/mcp/scripts/generate-catalog.ts:19-112`):** Parses all 7
  adapter `src/index.ts` barrels + local source imports as text (never executing DOM or
  framework runtimes), enriches metadata from `playground/src/registry.ts`, bundles the 17 flat
  `docs/components/*.md` guides + `heroui-parity.md` + `umsystem-style-provenance.md` +
  `packages/core/src/types.ts` + `packages/core/src/css/theme.css` into `dist/catalog.json`, and
  copies root `skills/` (`umstack-components`, `umstack-remix`) into `dist/skills/`.
- **Runtime contract (`packages/mcp/src/server.ts:16-159`):** Read-only stdio `McpServer`
  (`@modelcontextprotocol/server@2.5.0`, `zod@4.6.7`). Routes SDK `debug`/`warn` logs to
  `stderrLogger` (`packages/mcp/src/server.ts:16-19,78`) so JSON-RPC `stdout` framing is never
  corrupted. Pre-builds normalized search records and `Map` indices once inside `createServer`.
- **Tools & resources (`packages/mcp/src/server.ts:82-156`):** 5 read-only tools
  (`list_components`, `get_component`, `get_setup`, `list_guides`, `get_guide`) and 3 finite
  resource families (`umstack://catalog`, `umstack://setup/<framework>`,
  `umstack://guide/<slug>`).
- **Intentional boundaries
  ([2026-12-02-adapter-parity-fixes.md](../decisions/2026-12-02-adapter-parity-fixes.md)):**
  Bundles flat `docs/components/*.md` guides (not the 100 generated `<slug>/AGENTS.md` files);
  whitespace-only `category` in `list_components` intentionally returns empty results; consumers
  must keep copied skills and the MCP snapshot aligned with their installed `@umstack/*`
  release.

### `library-cli` (`packages/cli/`)
- Exposes binary `library` (`packages/cli/package.json:7-8`), bundling a standalone Node ESM
  executable externalizing `node:` imports.
- Scoped strictly to **2 Remix 3 starter templates** (`counter`, `toggle`;
  `packages/cli/src/registry.ts:8-93`) — **not** an installer for the full component catalog.
- **Atomic & non-destructive `add` (`packages/cli/src/index.ts:31-103`):** Resolves and
  validates *all* requested component names before creating directories or writing files (so one
  typo leaves output untouched), skips existing files, deduplicates repeated names and printed
  peer dependencies, and exits non-zero on unknown commands or missing `-o`/`--output` values.

### `playground` (`playground/`)
- Private Vite 8 multi-framework demo & EN/UK documentation site (`pnpm dev`, port `3000`;
  `playground/vite.config.ts:8-25`).
- `playground/src/registry.ts` is the shared catalog metadata source consumed by both the site
  and `@umstack/mcp`.
- Mounts real adapter roots lazily via `playground/src/previews.ts` with mandatory navigation
  disposal guards; preserves `:dir()` via `build.cssTarget: 'esnext'`
  (`playground/vite.config.ts:17`).
- Runs Node unit tests (`playground/package.json:9`: `node --test tests/*.test.mjs` covering
  `i18n` and `theme`) during `pnpm test`.

## Key Decision Records

- [2026-11-13-shared-ci-and-release-validation.md](../decisions/2026-11-13-shared-ci-and-release-validation.md)
  · [2026-11-13-nightly-builds.md](../decisions/2026-11-13-nightly-builds.md) ·
  [2026-11-13-node-26-support.md](../decisions/2026-11-13-node-26-support.md) ·
  [2026-11-13-distributable-mcp-and-skills.md](../decisions/2026-11-13-distributable-mcp-and-skills.md)
  ·
  [2026-11-22-component-guides-and-accessibility.md](../decisions/2026-11-22-component-guides-and-accessibility.md)
  ·
  [2026-12-02-verify-package-entry-files.md](../decisions/2026-12-02-verify-package-entry-files.md)
  · [2026-12-13-dependency-refresh.md](../decisions/2026-12-13-dependency-refresh.md)
