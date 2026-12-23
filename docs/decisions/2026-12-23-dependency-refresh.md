# Refresh dependencies and move to TypeScript 7

Date: 2026-12-23

## Decision

Move every direct workspace dependency to its newest suitable npm release, replace the discontinued
TypeScript native preview, and keep the published peer ranges as they are. This reuses two unlanded
commits, `fe160b3` (`chore/deps-1222`) and `479e0ea` (`chore/ts7-1222`), without the raised adapter
peer minimums in the first one.

| Package / pin | From | To |
| --- | --- | --- |
| `pnpm` (`packageManager`) | `12.29.0` | `12.30.1` |
| `@typescript/native-preview` | `7.0.0-dev.20260707.2` | removed |
| `@typescript/native` (`npm:typescript`) | — | `7.1.2` |
| `@angular/*` | `22.3.3` | `22.3.4` |
| `@remix-run/component` | `1.4.0` | `1.5.0` |
| `solid-js`, `@solidjs/web` | `2.0.5` | `2.0.6` |
| `svelte` | `5.61.0` | `5.63.0` |
| `@sveltejs/vite-plugin-svelte` | `7.3.3` | `7.4.0` |
| `svelte-check` | `4.8.0` | `4.8.2` |
| `vue` | `3.5.47` | `3.5.48` |
| `vue-tsc` | `3.4.1` | `3.4.4` |
| `@vitejs/plugin-vue` | `6.1.1` | `6.1.2` |
| `@modelcontextprotocol/server`, `client` | `2.5.0` | `2.6.0` |
| `@playwright/test` | `1.66.0` | `1.66.1` |
| `@types/react` | `19.3.3` | `19.3.4` |
| `vite` | `8.4.2` | `8.4.5` |

The three `minimumReleaseAgeExclude` entries are gone: those releases are now older than pnpm's
default age limit. The other direct dependencies and the SHA-pinned GitHub Actions already match
their newest stable releases.

## Peer ranges stay

Earlier refreshes raised each adapter's peer minimum to the refreshed version. That rejects
applications that work today, so this one leaves `peerDependencies` alone and asks the owner. With the
framework packages pinned to the published minimums (Angular 22.3.3, Remix component 1.4.0, Solid
2.0.5, Svelte 5.61.0, Vue 3.5.47), those five adapters build and pass their tests. React's minimum is
still its newest release.

## Adopted

1. **TypeScript 7.1.2** in the package scripts, as `tsc` instead of `tsgo`. The preview package had its
   last release on 2026-07-07. The emitted declarations are identical in every package that uses it.
   - `svelte-check` drops `--tsgo` and checks with the TypeScript 6 alias. With TypeScript 7.1 the flag
     needs `@sveltejs/ts-content-mapper` (0.x) in each `tsconfig.json`, and `svelte-check` calls that
     support experimental.
   - The alias keeps the name `typescript` for Angular and the Svelte packager. Its command is `tsc6`,
     so the two compilers do not collide.
2. **Svelte object `class`, attachments and derived const tags** in `InputOTP`, `MultiAutocomplete`,
   `Pagination` and the playground pagination example. Svelte 5.62 deprecates `class:`, `use:` and
   `{@const}`, and `svelte-check` fails on warnings. Every component compiles without warnings on 5.61.0.
3. **JSON import attribute** in `packages/angular/vite.config.ts`, which clears the Vite 8.4 warning about
   the native config loader that is planned to become the default.

## Why the earlier full run failed

Both runs of 2026-12-22 stopped in the playground build. `fe160b3` had not yet replaced a `class:`
directive in `SveltePaginationExample.svelte`. `479e0ea` still passed `--tsgo` to `svelte-check`, which
found no content mapper. Both commits were amended afterwards but not run in full again.

## Prereleases

None taken.

- `vitest` 5.2.0-beta.3: passes the Remix and Solid suites, with the same CPU time as 5.1.2 (27.5 s against
  27.4 s, 17.8 s against 17.4 s). Its new features are experimental and unused here.
- `vue` 3.6.0-rc.20 and `@angular/*` 22.4.0-next.2: outside the published peer ranges.
- `typescript` 7.2 and `@playwright/test` 1.67 nightlies, `pnpm` 13.0.0-alpha.0: nothing this workspace needs.

## Held

- **`@sveltejs/package` 4.0.1** (installed: 3.0.3). It writes runtime files to `dist/src` and declarations to
  `dist/types`, so every published Svelte target path changes, and it needs Node `^24.22.0 || >=26.9.0`.
- **`typescript` stays on the TypeScript 6 alias.** `@angular/compiler-cli` 22.3.4 and 22.4.0-next.2 both
  declare `typescript: ">=6.0 <6.1"`.

## Reviewed, not used

- `@remix-run/component` 1.5.0 `toMixin`: needs 1.5 at run time, above the peer minimum, and removes no code.
- `svelte` 5.62 `onAnimationFrame` and 5.63 `$state.deep`: above the peer minimum.
- `@modelcontextprotocol/server` 2.6.0 Events, Tasks and Skills extensions: experimental, and the server is a
  read-only stdio catalog.
- `pnpm` 12.30 tool dependencies: `tsc` already resolves without a name collision.

## Verification

Node 26.15.1.

- Frozen strict-peer install, `pnpm build`, `pnpm typecheck`, `pnpm test`, the `scripts/tests` suite,
  `pnpm docs:components --check`, `pnpm peers check` and `pnpm audit`: passed.
- `pnpm outdated -r`: only `@sveltejs/package`.
- Published output compared with a build of `43641c4`: the Vue declarations inline one private props alias
  and emit in another order; the bundles differ in local names, inlined constants and version stamps.
- Baseline: `packages/react/tests/hooks.test.tsx` ("reports clipboard success and returns to idle") failed once
  under load on `43641c4` and passed five times alone. It is a timing-sensitive test, not part of this change.
- **Not run:** `pnpm test:e2e`, any browser check, Node 24.

## Open for the owner

1. Raise the adapter peer minimums to the refreshed versions, as earlier refreshes did, or keep the
   wider ranges?
2. Move to `@sveltejs/package` 4, with its new `dist` layout, in the next breaking release?
