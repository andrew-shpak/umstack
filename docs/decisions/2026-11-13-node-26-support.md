# Support Node 26 alongside Node 24

Date: 2026-11-13

## Scope and decision

The root engine range `>=24.15.0` already admitted Node 26, but CI only ran on
Node 24, so nothing proved the playground or packages worked on the current LTS
line. Add Node 26 as a supported runtime without raising the minimum.

- `.github/actions/setup` accepts a `node-version` input (default `24`).
- `ci.yml` runs a `fail-fast: false` matrix on Node 24 and 26, so a failure on one
  major still reports the other.
- The verify action takes a `report-suffix` input. Each matrix leg uploads its
  browser reports under a distinct artifact name; identical names within one run
  would conflict.
- Nightly and tagged publishing stay on the Node 24 default. Releases are built
  on the engine floor that consumers are guaranteed to have.

The engine floor (`>=24.15.0`), the MCP package's `>=24.12.0` engine and its
`node24` bundle target are unchanged. No dependency, lockfile, or `.nvmrc` change
was needed.

## Compatibility review

- Every Node engine range in `pnpm-lock.yaml`, including the unquoted
  caret/`||` forms, ends in an open-ended `>=` alternative that includes 26.
- A source audit of `playground/`, `scripts/`, the CLI, the MCP package, the E2E
  configuration and Vitest configurations found no Node APIs that Node 26 removed
  or runtime-deprecated. Built-ins use the `node:` prefix, JSON imports use
  `with { type: 'json' }`, and file removal uses `fs.rm` with `recursive`.
- `playground/tests/i18n.test.mjs` uses the experimental
  `module.stripTypeScriptTypes`. It prints an `ExperimentalWarning` on both
  Node 24.21.0 and 26.13.1. It is the most likely place to break if that API changes.
- `packages/mcp` still passes `--experimental-strip-types`. On Node 26 it is a
  silent no-op, because type stripping is on by default.

## Verification and limits

Local run on Node 26.13.1 with pnpm 12.18.0. Each of the following passed:
`pnpm install --frozen-lockfile --offline` (lockfile unchanged),
`node --test scripts/tests/*.test.mjs` (16/16), `pnpm build` (885 entry points
verified), `pnpm --filter playground typecheck`, `pnpm --filter playground build`,
`pnpm --filter playground test` (8/8), workspace `pnpm typecheck`, workspace
`pnpm test` (1,441 Vitest tests across eight packages, plus the Node test
suites), and a Vite dev server answering HTTP 200. `process.release.lts` reports
`Lithium`. These runs included unrelated uncommitted Remix, Angular, Web and
core CSS work that was in the checkout at the time.

Neither Playwright E2E nor browser automation was run locally. The Node 26 CI
leg is the first full browser run on 26. The workflow changes were checked for
YAML validity only, and have not run on GitHub Actions yet.
