# Domain Logic Atlas — `library` (UMStack)

> **Role:** Multi-framework UI component system (`@umstack/*`), light-DOM Web Components,
> layered plain-CSS design tokens, Remix starter CLI (`library-cli`), read-only MCP catalog
> server (`@umstack/mcp`), portable agent skills, and interactive playground.
> **Stack:** `lib-ts` — TypeScript (`tsgo` + TS 6 compiler alias), plain layered CSS
> (`@layer base` / `@layer components`), Vite 8, Vitest 5, pnpm `12.29.0` workspace
> (`Node >=24.15.0`, CI matrix on Node `24` and `26`).
> **Verified at HEAD:** `d2494ac` (`2026-12-22`, full read) — 11 workspace
> packages (10 public at `0.1.0`, 1 private `playground`), 957 manifest entry targets,
> 69 core CSS files, 44 decision records under `docs/decisions/`, 180 Markdown docs under `docs/`,
> and 13 chat-mined owner rulings in [chat-logic.md](chat-logic.md).
> **Cross-Repo Neighbors:** See [Cross-Project Connections](#cross-project-connections) below for
> bidirectional links to `umsystem-ui`, `documents-ui`, `ai-chat`, `plagiarism`, `session-review`,
> and the Central Ecosystem Atlas.

## Task-to-Domain Router

| Domain / Subsystem | Exact Code Anchors | Key Exports & Contracts | Sheet & Key Decisions | Consumers |
| --- | --- | --- | --- | --- |
| **Tokens, CSS Layers & Theme** | `packages/core/src/css/theme.css:29-305`, `packages/core/src/css/index.css:1-67`, `packages/core/src/css/a11y.css:1-72`, `packages/core/src/css/animations.css:29-411`, `packages/core/src/css/preflight.css:12-275`, `packages/core/src/css/select.css:439-470`, `packages/core/src/css/accordion.css:165-188` | `@umstack/core/css` (67 aggregated files), `./css/preflight` (opt-in), `./css/a11y`, 64 component `./css/*` subpaths; `--um-*` full HSL colors; `data-theme`/`.light`/`.dark`; NextUI v2 + UMSystem recipes | [tokens-and-styling.md](tokens-and-styling.md) · [modern-css](../decisions/2026-11-13-modern-css.md), [mobile](../decisions/2026-11-13-mobile-components.md), [select-touch](../decisions/2026-11-27-select-touch-sizing.md), [solid2-nextui](../decisions/2026-11-21-solid2-nextui-visuals.md) | All 7 UI adapters, `playground`, `umsystem-ui` visual parity |
| **Core Controllers, State & A11y** | `packages/core/src/dialog.ts:46-185`, `packages/core/src/collection.ts:25-315`, `packages/core/src/autocomplete.ts:56-278`, `packages/core/src/checkbox-group.ts:46-98`, `packages/core/src/native-select.ts:15-91`, `packages/core/src/date-field.ts:40-274`, `packages/core/src/calendar.ts:35-180`, `packages/core/src/search-input.ts:44-177`, `packages/core/src/copy-button.ts:13-95`, `packages/core/src/toast-timer.ts:2-54`, `packages/core/src/upload.ts:9-147`, `packages/core/src/a11y.ts:9-59`, `packages/core/src/media-query.ts:1-26` | Zero-framework state/controllers (`@internationalized/date` sole runtime dep); sync DOM & form state before callbacks; `AbortSignal`/cleanup teardown; `mergeAriaIds`, `syncAriaAttributes`, `describeTooltipTrigger`, `createMediaQuery`; hook primitives `Debouncer`, `bindHotkey`, `observeInteractOutside`, `observeElementSize`, `Announcer` | [core-controllers-and-a11y.md](core-controllers-and-a11y.md) · [native-html](../decisions/2026-11-13-native-html.md), [a11y](../decisions/2026-11-13-component-accessibility.md), [dialogs](../decisions/2026-11-21-cross-adapter-dialogs.md), [parity-fixes](../decisions/2026-12-02-adapter-parity-fixes.md), [media-query](../decisions/2026-11-22-media-query-hooks.md) | `@umstack/{web,remix,react,vue,svelte,solid,angular}` |
| **Multi-Framework Adapter Matrix** | `packages/web/src/register.ts:60-187`, `packages/remix/src/dialog.ts:26-65`, `packages/react/src/button.tsx:61-89`, `packages/react/src/merge-refs.ts:11-27`, `packages/solid/src/button.tsx:94-125`, `packages/angular/src/input.component.ts:15-102`, `packages/vue/src/dialog-binding.ts:9-76`, `packages/svelte/src/dialog.svelte.ts:16-35` | 7 UI adapters: `web` (112 `um-*`), `svelte`/`angular` (112 each), `remix` (100, `@remix-run/component`), `vue`/`solid` (97 each), `react` (95); React/Solid/Angular wrap `<um-button>` & `<um-input>`; framework media-query hooks (`use*` / Angular `inject*`) | [framework-adapters.md](framework-adapters.md) · [framework-support](../decisions/2026-11-13-framework-support.md), [remix-1.2](../decisions/2026-11-13-remix-1.2.md), [app-adapters](../decisions/2026-11-13-shared-application-adapters.md), [react-ref](../decisions/2026-11-20-react-ref-cleanup.md), [angular-meta](../decisions/2026-11-27-angular-package-metadata.md) | Apps on Web, Remix 3, React 19, Vue 3.5, Svelte 5, Solid 2, Angular 22 |
| **Build, Exports, CI & Distribution** | `scripts/check-package-exports.mjs:6-24`, `scripts/check-release.mjs:9-26`, `scripts/prepare-nightly.mjs:11-87`, `scripts/generate-component-guides.mjs:19-120`, `packages/mcp/src/server.ts:16-159`, `packages/mcp/scripts/generate-catalog.ts:19-112`, `packages/cli/src/index.ts:31-103`, `.github/actions/verify/action.yml:1-40` | 957 entry-file checks; lockstep `v*` SemVer & daily `@nightly` publishing; `ngc` partial Angular builds; `svelte-package`; `vue-tsc`; read-only MCP stdio catalog (`stderrLogger`) + `skills/`; Remix-only `library-cli` (`counter`, `toggle`) | [build-exports-and-distribution.md](build-exports-and-distribution.md) · [ci-release](../decisions/2026-11-13-shared-ci-and-release-validation.md), [nightly](../decisions/2026-11-13-nightly-builds.md), [mcp-skills](../decisions/2026-11-13-distributable-mcp-and-skills.md), [entry-files](../decisions/2026-12-02-verify-package-entry-files.md), [deps-refresh](../decisions/2026-12-13-dependency-refresh.md) | npm (`latest`/`next`/`nightly`), coding agents via `@umstack/mcp` + `skills/` |
| **Chat-Mined Owner Rulings** | `packages/core/src/css/theme.css:1-305`, `packages/angular/tsconfig.build.json:8-11`, `packages/core/src/media-query.ts:1-26`, `scripts/check-release.mjs:9-26` | 13 durable rulings (`CHAT-01`..`CHAT-13`) from 1-year T3 + Claude/Codex + 24h delta chats: NextUI v2 styles vs v3 scope, native HTML first, shared app components priority, Solid 2 / Remix 3 baselines, Angular partial metadata, idiomatic hooks, distributable MCP, Rust/Leptos gap | [chat-logic.md](chat-logic.md) · [framework-support](../decisions/2026-11-13-framework-support.md), [solid2-nextui](../decisions/2026-11-21-solid2-nextui-visuals.md), [angular-meta](../decisions/2026-11-27-angular-package-metadata.md) | All maintainers & coding agents working across `library` and UMStack consumers |

## Workspace Package Inventory

| Package | Path | Peer / Runtime Baseline | Public Exports (Entry Targets) | Test Runner |
| --- | --- | --- | --- | --- |
| `@umstack/core` | `packages/core/` | `@internationalized/date@3.12.4` (0 framework peers) | 72 exports (76 targets) | `vitest run` |
| `@umstack/web` | `packages/web/` | Browser Custom Elements (0 peers) | 67 exports (136 targets, 112 `um-*`) | `vitest run` |
| `@umstack/remix` | `packages/remix/` | `@remix-run/component ^1.4.0` | 59 exports (121 targets, 100 comps) | `vitest run` |
| `@umstack/vue` | `packages/vue/` | `vue ^3.5.47` | 54 exports (111 targets, 97 comps) | `vitest run` |
| `@umstack/svelte` | `packages/svelte/` | `svelte ^5.61.0` | 64 exports (154 targets, 112 comps) | `vitest run` |
| `@umstack/solid` | `packages/solid/` | `solid-js ^2.0.5`, `@solidjs/web ^2.0.5` | 56 exports (115 targets, 97 comps) | `vitest run` |
| `@umstack/react` | `packages/react/` | `react ^19.3.1`, `react-dom ^19.3.1` | 52 exports (107 targets, 95 comps) | `vitest run` |
| `@umstack/angular` | `packages/angular/` | `@angular/core ^22.3.3`, `@angular/common ^22.3.3` | 65 exports (133 targets, 112 comps) | `vitest run` (`dist/`) |
| `library-cli` | `packages/cli/` | Node ESM (`bin: library`) | 0 subpath exports (1 bin target) | `node --test` |
| `@umstack/mcp` | `packages/mcp/` | `@modelcontextprotocol/server@2.5.0`, `zod@4.6.7` | 1 export + `bin` + `dist/skills/` (3 targets) | `node --test` + `tsgo` |
| `playground` | `playground/` | Private Vite 8 demo site (port `3000`) | Private (not published) | `node --test` |

## System Logic Graph

```mermaid
flowchart TD
  tokens["Core CSS Tokens & Layers (@umstack/core/css/*)"]
  controllers["Core State & Controllers (@umstack/core + @internationalized/date)"]
  web["@umstack/web (112 um-* Light-DOM Custom Elements)"]
  remix["@umstack/remix (100 Native Remix 3 Components)"]
  nativeAdapters["Native SFC/Runes Adapters (@umstack/vue, @umstack/svelte)"]
  mixedAdapters["Mixed Native + um-* Adapters (@umstack/react, @umstack/solid, @umstack/angular)"]
  playground["playground (Multi-Framework Vite Demos & Registry)"]
  cli["library-cli (Remix counter/toggle Templates)"]
  exportsCheck["Export & Guide Gates (check-package-exports, generate-component-guides)"]
  mcp["@umstack/mcp + skills/ (Static Text Snapshot + Stdio Server)"]
  verifyGate["CI & Release Gate (verify action: peers, build, typecheck, test, E2E)"]
  publish["Publish Pipelines (v* Tag -> latest/next, Cron -> @nightly)"]

  tokens --> web
  tokens --> remix
  tokens --> nativeAdapters
  tokens --> mixedAdapters
  controllers --> web
  controllers --> remix
  controllers --> nativeAdapters
  controllers --> mixedAdapters
  web -. "Runtime registration needed for Button/Input wrappers" .-> mixedAdapters
  web --> playground
  remix --> playground
  nativeAdapters --> playground
  mixedAdapters --> playground
  remix -. "Static source & barrel discovery" .-> mcp
  web -. "Static source & barrel discovery" .-> mcp
  nativeAdapters -. "Static source & barrel discovery" .-> mcp
  mixedAdapters -. "Static source & barrel discovery" .-> mcp
  playground -. "Catalog metadata (registry.ts)" .-> mcp
  tokens --> exportsCheck
  web --> exportsCheck
  remix --> exportsCheck
  nativeAdapters --> exportsCheck
  mixedAdapters --> exportsCheck
  cli --> exportsCheck
  mcp --> exportsCheck
  exportsCheck --> verifyGate
  verifyGate --> publish
```

## Cross-Cutting Library Invariants ("Do Not Break")

1. **Core has zero framework dependencies and zero custom elements:** `@umstack/core` depends
   solely on `@internationalized/date@3.12.4` (`packages/core/package.json:110-112`); legacy
   custom elements were removed (`docs/decisions/2026-12-02-remove-legacy-dead-code.md`). Never
   import framework runtimes or define custom elements in `packages/core/src/`.
2. **Layered plain CSS with opt-in preflight:** Theme tokens live in `@layer base`
   (`packages/core/src/css/theme.css:29`), component rules and `a11y.css` live in
   `@layer components` (`packages/core/src/css/a11y.css:2`),
   `packages/core/src/css/index.css:1-67` aggregates 67 stylesheets excluding `preflight.css`,
   and `packages/core/package.json:91-93` sets `"sideEffects": ["*.css"]`. Unlayered host resets
   override component rules.
3. **NextUI v2 / UMSystem visual contract preserved:** `--um-*` tokens store full HSL colors for
   plain-CSS `color-mix()` without Tailwind; `--um-danger-solid` flips light `danger-600` / dark
   `danger-300` (`packages/core/src/css/theme.css:129,264`);
   `packages/core/src/__tests__/umsystem-style-parity.test.ts:70-263` asserts zero unresolved
   core custom properties and captured UMSystem recipes. Do not migrate to HeroUI v3 styles
   unless explicitly requested.
4. **Native HTML default & ARIA composite boundary:** Build on native `<button>`, `<input>`,
   `<select>`, `<progress>`, `<details>`, `<dialog>`, and Popover API
   (`docs/components/native-html.md:7`); ARIA composites apply only where HTML lacks the widget
   (`Menu`, `Listbox`, `Tabs`, `Autocomplete`). Keep Select's coarse-pointer rule after
   `font: inherit` (`packages/core/src/css/select.css:439,469-470`).
5. **Synchronous DOM & form state before callbacks + microtask reset:**
   `NativeSelectController.select` (`packages/core/src/native-select.ts:78-84`),
   `AutocompleteState.change` (`packages/core/src/autocomplete.ts:85-92`),
   `UploadController.addFiles` (`packages/core/src/upload.ts:119-122`), and `CheckboxGroup`
   adapters flush native form values and validity *before* invoking consumer callbacks (which
   may immediately submit the form), and defer native `reset` via `queueMicrotask` so listeners
   can cancel it (`packages/core/src/native-select.ts:41-47`).
6. **Single shared `DialogController` lifecycle across all 7 adapters:**
   `packages/core/src/dialog.ts:46-185` owns `showModal()`, dynamic Tab cycling (with
   radio-group collapse), backdrop drag-guard, `method="dialog"` form interception,
   `[data-dialog-close]`, dynamic `aria-labelledby`/`aria-describedby`, native `close` race
   protection (`packages/core/src/dialog.ts:120-122`), and focus restoration. Web dialogs opt into
   `connectedMoveCallback` (`packages/web/src/elements/dialog.ts:38-40`).
7. **Remix 3 is not React:** `@umstack/remix` targets `@remix-run/component@^1.4.0`
   (`packages/remix/package.json:259-260`) — components take `Handle<Props>`, return a zero-arg
   render closure reading `handle.props`, update local state with `handle.update()`, and bind
   `mix={[on(...)]}`/`ref(...)`. Never import `react`/`react-dom`. `tsconfig.base.json:6-7` sets
   `jsxImportSource: "@remix-run/component"`, so non-Remix packages must override it.
8. **Legacy Custom Element wrappers require client registration & strict boolean
   serialization:** Only `Button` and `Input` in React (`packages/react/src/button.tsx:61`,
   `packages/react/src/input.tsx:111`), Solid (`packages/solid/src/button.tsx:98`,
   `packages/solid/src/input.tsx:114`), and Angular
   (`packages/angular/src/button.component.ts:8`, `packages/angular/src/input.component.ts:18`
   via `CUSTOM_ELEMENTS_SCHEMA`) still wrap `um-*` tags. Those adapters never register `um-*`
   elements; consumers must import `@umstack/web`. Omit false booleans (`val || undefined` in
   JSX; `flag() ? '' : null` in Angular), preserving Input's `noClear() ? 'false' : null`
   exception (`packages/angular/src/input.component.ts:37-40`).
9. **Accessible naming, merged descriptions & high-contrast baseline:** `syncAriaAttributes`
   (`packages/core/src/a11y.ts:18-33`) forwards host `aria-*` onto semantic controls while
   merging built-in help/errors via `mergeAriaIds` (`packages/core/src/a11y.ts:9-12`);
   `describeTooltipTrigger` (`packages/core/src/a11y.ts:36-59`) tracks focusable descendants
   with `MutationObserver`; `packages/core/src/css/a11y.css:16-71` enforces `:focus-visible`
   outlines and `@media (forced-colors: active)` native fallbacks.
10. **Strict peer baselines & dual TypeScript compiler split:** Adapter `peerDependencies`
    declare same-major caret ranges verified by `pnpm peers check`
    ([framework-support.md](../framework-support.md)). Native checking uses `tsgo`, while
    `typescript` stays aliased to `npm:@typescript/typescript6@^6.0.2` because
    `@angular/compiler-cli@22.3.3` and `@sveltejs/package@3.0.3` require TS 6
    ([2026-12-13-dependency-refresh.md](../decisions/2026-12-13-dependency-refresh.md)).
11. **Manifest-to-disk export parity & lockstep release gating:**
    `scripts/check-package-exports.mjs:6-24` verifies all 957 entry targets (`exports`, `main`,
    `module`, `types`, `svelte`, `bin`) are files on disk after `pnpm build`.
    `scripts/check-release.mjs:14-26` fails closed unless all 10 public packages match the `v*`
    tag (`latest` vs `next`), and `scripts/prepare-nightly.mjs:11-64` rewrites internal
    workspace specs to exact nightly versions.
12. **Read-only MCP stdio isolation & static catalog generation:**
    `packages/mcp/src/server.ts:16-19,78` routes SDK diagnostics to `stderrLogger` so `stdout`
    JSON-RPC framing stays intact. `packages/mcp/scripts/generate-catalog.ts:17-38` and
    `scripts/component-exports.ts:32-54` parse barrels and sources as text without importing DOM
    or framework runtimes.

## Verification & Shared-Checkout Runbook

- **Workspace gates:** `pnpm peers check`, `node --test scripts/tests/*.test.mjs`,
  `pnpm docs:components --check`, `pnpm build` (builds all 11 packages + export check),
  `pnpm typecheck` (builds `@umstack/core` first, then checks all packages), `pnpm test` (runs
  all 11 packages).
- **Build-order traps:** Build `@umstack/core` before targeted adapter typechecks/builds; build
  `@umstack/angular` before running its tests (`dist/` is tested). Avoid concurrent
  `@umstack/core` builds in a shared checkout (`packages/core/dist/` collisions).
- **Browser boundary:** Unit/jsdom tests and builds do **not** prove browser layout, native
  `<dialog>` top-layer behavior, or screen-reader announcements; run `pnpm test:e2e` only when
  explicitly requested ([verification.md](../verification.md)).

## Doc-vs-Code Drift Found

| ID | Severity | Document Claim | Code Truth at HEAD `d2494ac` |
| --- | --- | --- | --- |
| `DRIFT-01` | Medium | [umsystem-style-provenance.md:129-131](../umsystem-style-provenance.md) claims the 6 UMSystem application components are exported only from `@umstack/remix` and `@umstack/web` and other adapters "do not yet expose named wrappers." | All 6 families (`EmptyState`, `Stat`, `Stepper`/`StepperItem`, `CopyButton`, `SearchInput`, `NavLink`) are implemented natively and exported (root + subpaths) in all 7 adapters (`packages/react/package.json:195-218`, [2026-11-13-shared-application-adapters.md](../decisions/2026-11-13-shared-application-adapters.md)). |
| `DRIFT-02` | Medium | [remix.md:1,3](../components/remix.md) and [heroui-parity.md:361](../heroui-parity.md) state `@umstack/remix` targets `@remix-run/component ^1.3.0` / `1.3.0`. | `packages/remix/package.json:259-260` requires `"@remix-run/component": "^1.4.0"` (updated in [2026-12-13-dependency-refresh.md](../decisions/2026-12-13-dependency-refresh.md)). |
| `DRIFT-03` | Low | [playground/AGENTS.md:44](../../playground/AGENTS.md) states "There is no playground unit-test script." | `playground/package.json:9` defines `"test": "node --test tests/*.test.mjs"` (`playground/tests/i18n.test.mjs`, `theme.test.mjs`), executed by root `pnpm test`. |
| `DRIFT-04` | Medium | `Autocomplete` and `DatePicker` are exported from `src/index.ts` (and built by Vite/Svelte) in React (`packages/react/src/index.ts:141-145`), Vue (`packages/vue/src/index.ts:47-48`), Svelte (`packages/svelte/src/index.ts:47-54`), and Angular (`packages/angular/src/index.ts:45-46`). | `packages/{react,vue,svelte,angular}/package.json` omit `./autocomplete` and `./date-picker` subpath `exports` (present only in `web`, `remix`, `solid`); `packages/core/vite.config.ts:13` also emits `dist/pagination.js` without a `./pagination` export in `packages/core/package.json`. |
| `DRIFT-05` | Low | Root `package.json:23` requires `"node": ">=24.15.0"`, whereas `packages/mcp/package.json:20-21` and [packages/mcp/README.md:5](../../packages/mcp/README.md) still specify `>=24.12.0` (`Node.js 24.12+`), and `packages/vue/src/components/` retains 7 unused legacy SFCs not imported by `packages/vue/src/index.ts`. | Standalone MCP engine floor lags the workspace floor (`>=24.15.0`); active Vue components live flat in `packages/vue/src/*.vue`. |
| `DRIFT-06` | Medium | [hooks.md:3-18](../hooks.md) says every framework package exports the seven interaction hooks, and `pnpm docs:components --check` promises a current guide for every component. | Only Svelte (`packages/svelte/src/hooks.svelte.ts`) and Angular (`packages/angular/src/hooks.ts`) export the hooks. The 12 new components exist only in Web, Svelte and Angular. The guide check, a CI step (`.github/actions/verify/action.yml:13-15`), fails on 17 missing or stale guides. The rest of the [2026-12-22 expansion](../decisions/2026-12-22-component-and-hook-expansion.md) closes this. |

## Cross-Project Connections

| Project / Atlas | Direction & Relationship | Verified Seam, Status & Local Anchors | Target Atlas Path |
| --- | --- | --- | --- |
| **Central Ecosystem Atlas** | Hub (`library` <-> all 25 ecosystem repos) | Aggregates cross-project domain logic, shared seams, and Wave 2 chat rulings across the full UMStack/UMSystem ecosystem (synthesized after Wave 2). | [Central Ecosystem Atlas](file:///Users/andrewshpak/.claude/session-review/reports/domain-logic-atlas/README.md) (`/Users/andrewshpak/.claude/session-review/reports/domain-logic-atlas/README.md`) |
| `umsystem-ui` (`web-ts`, `2948472664`) | Upstream style provenance & 6 shared application components | Visual tokens/recipes (`@heroui/theme@2.4.26` + UMSystem contrast/spacing rules) and 6 shared components (`EmptyState`, `Stat`, `Stepper`, `CopyButton`, `SearchInput`, `NavLink`) across all 7 adapters; guarded by `packages/core/src/__tests__/umsystem-style-parity.test.ts:70-263` and `e2e/umsystem-style-parity.spec.ts`. Open gaps: `DRIFT-01` (stale provenance note) & `DRIFT-04` (`./autocomplete`/`./date-picker` missing from React/Vue/Svelte/Angular `exports`). | [umsystem-ui atlas](file:///Users/andrewshpak/Workspace/umsystem/UI/Github/umsystem-ui/docs/domain-logic/README.md) |
| `documents-ui` (`web-ts`, `139228c4`) | Historical migration origin (April 2026) | Original Remix 3 primitive extraction source ([2026-04-15-component-migration-design.md](../superpowers/specs/2026-04-15-component-migration-design.md)). `documents-ui` has since cut over to React 19.3 / React Router 8.5 SSR and holds no `@umstack/*` manifest dependency. | [documents-ui atlas](file:///Users/andrewshpak/Workspace/Github/documents-ui/docs/domain-logic/README.md) |
| `ai-chat` (`rust-leptos-pgvector`, `779fea49`) & `plagiarism` (`rust-leptos-pg19`, `30fcaa1`) | Potential downstream Rust/Leptos consumers (`CHAT-13`) | No manifest pin or Rust/Leptos adapter crate in `library` at `d2494ac`; `2026-12-13` `ai-chat` chat (`dae434fe`) asked for a Rust UI component option alongside Svelte/Angular (or reusing existing). Browser reuse today goes through `@umstack/web` (`packages/web/src/register.ts:60-187`) + `@umstack/core/css`. | [ai-chat atlas](file:///Users/andrewshpak/Workspace/Github/ai-chat/docs/domain-logic/README.md) · [plagiarism atlas](file:///Users/andrewshpak/Workspace/Github/plagiarism/docs/domain-logic/README.md) |
| `session-review` (`meta-py`, `9315ad1`) | Cross-repo governance & maintenance | Tracks `library` in scheduled maintenance/session-review rules; `sadivnyk-web` (`429b5b5`) has zero manifest or design-system coupling to `library` at HEAD. | [session-review atlas](file:///Users/andrewshpak/.claude/session-review/docs/domain-logic/README.md) |
