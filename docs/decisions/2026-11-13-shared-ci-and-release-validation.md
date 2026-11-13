# Share CI validation and guard npm releases

Date: 2026-11-13

## Scope and decision

The repository already had CI and npm publishing workflows. Both repeated tool
setup and build/typecheck/unit-test steps, while tagged releases skipped the
browser gate and did not check the tag against package versions. Reuse local
composite actions for setup and validation so both workflows use the same checks.
Keep package installation and peer checks visible in each caller; these were
already being updated by another task in the shared checkout.

The verification action runs the release-tooling tests, workspace build (including
export validation), typecheck, package tests, and Chromium tests in that order.
Retain browser reports for seven days, including after failures. Setup uses the
manifest's pnpm version and Node 24 by default, with the lockfile as the cache key
input. CI also runs a Node 26 leg; see [Node 26 support](2026-11-13-node-26-support.md).

Grant only read access to repository contents, disable checkout credential
persistence, and pin external actions to the upstream release commit SHAs checked
during this session. Dependabot checks the GitHub Actions ecosystem weekly to keep
these immutable references maintained. Cancel superseded CI runs, set job timeouts,
and serialize npm publishing with a queue so a new release does not cancel an
active or pending one. See the current [GitHub concurrency documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency).

## Release contract

All ten public packages currently use the same version. `check-release.mjs`
validates a `vMAJOR.MINOR.PATCH` tag, optionally with SemVer prerelease identifiers,
against every non-private package before expensive checks or publication. Missing
packages, invalid tags, numeric leading zeroes, build metadata, and mismatches
fail closed. If independent package versioning is introduced, revise this policy
explicitly rather than silently publishing a mixed release.

The user confirmed stable releases use `latest` and prereleases use `next`.
The validated channel is passed through the workflow environment, avoiding shell
interpolation of tag text. This avoids the default behavior where
[`pnpm publish` updates `latest`](https://pnpm.io/cli/publish#--tag-tag).
Publishing retains the existing `NPM_TOKEN` secret contract; it does not claim npm
trusted publishing is configured. No token is passed to install/build/test steps.

`workspace-packages.mjs` is the shared manifest discovery boundary for release and
export checks. It reads actual package directories once per invocation, skips
directories without a manifest, and surfaces malformed manifests. Built-in Node
tests use temporary fixture packages and never call a registry or publish command.

## Verification and limits

- Six release/tooling tests pass, including temporary-fixture CLI success/failure,
  private-package exclusion, malformed tags, mismatches, and invalid manifests.
- The release preflight passes for the current ten `0.1.0` packages.
- `pnpm peers check` passes.
- `pnpm build` passes and validates 885 package runtime/declaration paths.
- `pnpm typecheck` passes, including the native Vue/Svelte checks and playground.
- Both workflow files and all action/Dependabot YAML files parse successfully.
- Actionlint 1.7.12 passes with only its unsupported `concurrency.queue` field
  diagnostic excluded. The field is explicitly documented in current GitHub
  syntax; all other lint diagnostics remain enabled.
- `pnpm test` passes: 1,557 tests across all packages and the playground. The
  initial run failed on a missing generated MCP skill file while other sessions
  were rebuilding the shared checkout; the complete rerun passed.

Local browser/E2E execution was not requested and was not run by this task. The
workflows configure that gate for GitHub runners; a local build or jsdom test does
not establish native browser behavior. No remote is configured in this checkout,
so no hosted workflow, npm publication, credentials, or deployment was exercised.
Existing adapter changes and other sessions' files remain outside this commit.
