# Current stable framework support baselines

Date: 2026-11-13

## Decision

Use current stable releases as the supported minimums, as explicitly selected
by the user: React/React DOM 19.3.1, Vue 3.5.45, Svelte 5.57.3, Solid 1.9.19,
Angular core/common 22.2.6, and Remix's `@remix-run/component` 1.2.0.
Declare caret peer ranges so an unreviewed future major is not advertised as
compatible. Keep framework runtime dependencies in the consuming application.

The package manifests are authoritative. Document the support policy and show
the manifest-derived requirements in the English/Ukrainian setup guide. The
existing MCP catalog generator already reads peer requirements from these
manifests. Enable strict peer installation and `pnpm peers check` in CI and
publishing, so a frozen lockfile does not substitute for a peer compatibility
check.

## Review and tradeoffs

The former React, Vue, Svelte, and Solid ranges had no upper major bound. The
Svelte source also uses `$props.id()`, which was introduced after 5.0.0, so its
previous minimum was not accurate. Angular's core/common requirements differed;
they now share the same baseline. Angular's application compiler must be at
least as recent as the library compiler, per its
[library compatibility guidance](https://angular.dev/tools/libraries/creating-libraries#ensuring-library-version-compatibility).

This policy intentionally excludes older API-compatible releases. Supporting
those would require a separate minimum-version test matrix; newer locked
development dependencies alone would not prove older runtime support.

`pnpm update -r --latest` and `pnpm outdated -r --format json` found the direct
dependencies already current in the shared working tree. Dependency version
bumps and the lockfile are owned by the concurrent dependency-upgrade session;
the Remix lifecycle migration is owned by the concurrent Remix session. This
change commits only support metadata, documentation, and peer verification.
The dependency update landed separately as `ac6a210` before this support change.
The latest published native-preview checker remains necessary for `tsgo`;
the maintained TypeScript 6 alias satisfies Angular compiler-cli's `>=6.0 <6.1`
requirement. Do not replace it with TypeScript 7 merely to follow the latest tag.

## Verification

- Frozen strict-peer installation and `pnpm peers check` passed after the peer
  changes. No lockfile rewrite was required for these ranges.
- Direct-dependency freshness check returned `{}`. A Node metadata check verified
  that all six adapters' declared floors match their installed stable runtimes,
  and that the setup guide's shared map exposes those same requirements.
- Focused `tsgo` checking passed for the support map and setup guide, including
  the Vite CSS declarations and JSON module resolution.
- A jsdom smoke check rendered the actual setup guide in English and Ukrainian:
  all seven adapter rows, three column headers, and manifest-derived ranges
  matched. This checks DOM content, not browser layout or interaction.
- Production audit reported zero advisories. The full audit reported one low
  advisory in development-only `deepmerge@4.3.1`, through the Svelte Vite plugin:
  [GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4).
  Upstream reports no patched release. This finding is retained, not suppressed.
- The initial workspace build failed during the concurrent Remix 1.2 lifecycle
  migration. After migration commit `347ba18`, the coordinated final root
  `pnpm build` passed (885 entry points), `pnpm typecheck` passed, and `pnpm test`
  passed, including 309 Remix tests and eight playground tests. The Remix
  session ran these once for the shared checkout; its final test log is
  `/tmp/remix-workspace-test-verified.log`. No duplicate workspace run or
  browser/E2E run was performed by this session.
