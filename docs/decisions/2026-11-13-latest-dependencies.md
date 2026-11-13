# Refresh workspace dependencies to current releases

Date: 2026-11-13

## Decision

Update existing direct dependency declarations to the npm registry's current
`latest` releases, preserve workspace references and the TypeScript 6 npm alias,
and regenerate the lockfile. Update pnpm from 12.3.4 to 12.18.0 and the Node
minimum from 24.12.0 to 24.15.0, matching the updated Angular and jsdom engine
requirements. The existing CI action major tags already cover their current
releases and need no version change.

The refresh includes Remix component 1.2.0, Angular 22.2.6, React 19.3.1,
Vue 3.5.45, Svelte 5.57.3, Solid 1.9.19, Vite 8.3.8, Vitest 5.1.0,
jsdom 31.0.0, Playwright 1.65.0, and the current framework/build plugins.
The existing `@typescript/native-preview` 7.0.0-dev.20260707.2 and
`@typescript/typescript6` 6.0.2 pins already match their latest published tags.

Keep the exact-version release-age exception that pnpm generated for
`@vitejs/plugin-vue@6.0.11`; it permits this explicitly requested latest release
without disabling the policy for other dependencies.

## Compatibility and ownership

jsdom 31 checks ancestor display styles before granting focus. Update the Web
date-picker and overlay test doubles to model popover visibility as well as
toggle events. This preserves their focus assertions without changing component
behavior or adding a dependency compatibility layer.

The concurrent Remix upgrade session owns the required migration from render
arguments to `handle.props`, its runtime regressions, and consumer examples.
This dependency commit includes the Remix package and peer version but does not
include that session's source changes. The concurrent framework-support session
owns the other framework peer minimums and stricter CI checks. Preserve those
and other component work by staging only dependency fields, the corresponding
lockfile, these two Web test corrections, and this record.

## Verification and limits

Verify dependency installation in a separate source snapshot so shared
`dist/` output and concurrent edits cannot interfere:

- `pnpm install --frozen-lockfile --strict-peer-dependencies` passes.
- `pnpm peers check` reports no peer dependency issues.
- `pnpm outdated -r --format json` reports no outdated direct packages.
- The two affected Web suites pass all 31 tests with jsdom 31.
- After building core, 1,048 package tests pass across core, Web, React, Vue,
  Svelte, Solid, CLI, and MCP in the isolated dependency snapshot based on
  `7da24e8`. The playground passes 7 of 8 tests; its remaining assertion reports
  a missing Ukrainian translation for an accessibility description introduced
  by the concurrent accessibility commit. That translation belongs to its owner.

Full workspace build/typecheck/test certification waits for the separately owned
Remix migration. Exploratory checks of that migration are not proof of this
dependency-only commit. No browser automation or E2E run was performed here.

`pnpm audit` reports one low-severity development dependency advisory:
`deepmerge` 4.3.1 through `@sveltejs/vite-plugin-svelte`,
[GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4).
The registry reports no published patched version; no speculative override or
audit suppression is introduced.
