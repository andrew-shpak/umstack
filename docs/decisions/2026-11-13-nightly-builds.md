# Daily nightly packages

Date: 2026-11-13

## Decision

Add a daily 02:17 UTC workflow and manual dispatch for the default branch. Build
installable prereleases for all public workspace packages under npm's `nightly`
tag, and retain their tarballs as GitHub Actions artifacts for 14 days. Reuse the
committed setup and verification composite actions so CI, stable publication,
and nightly publication run the same gates. Browser reports retain the existing
seven-day policy. Use the existing `NPM_TOKEN` only in the publishing step.

Use `<base>-nightly.<UTC timestamp>.<run ID>.<attempt>` for every public package.
Validate synchronized source versions and all inputs before rewriting any
manifest. Preserve private package versions and external dependency ranges;
point every internal dependency at the exact nightly. Preserve the `workspace:`
protocol where already used so pnpm retains local resolution and packs exact
published versions. Reuse `workspacePackages` for package discovery and include
the private root/playground consumers when rewriting dependency references.

Install the frozen lockfile and check peers before preparing versions. Build
after preparing versions so generated MCP catalog and other package metadata
describe the release being published. All edits happen in the disposable CI
checkout. Do not commit version changes or create release tags. The stable
`latest` and prerelease `next` channels retain their existing behavior.

Use the same `npm-publish` concurrency group as stable releases with
`cancel-in-progress: false` and `queue: max`. This prevents interleaved publishing
and retains queued runs. Upload the verified tarballs before publishing so they
remain inspectable if npm fails. npm publication is still per package and cannot
guarantee atomic release of the full workspace.

## Verification

Two agents implemented/tested version preparation and independently reviewed
the workflow and pnpm packing behavior. Local verification used an isolated
snapshot of the then-current working tree, including concurrent component
changes, with Node 26.13.1 and the pinned pnpm 12.18.0:

- Frozen strict-peer install and `pnpm peers check` passed.
- All 16 tooling tests passed, including 10 new nightly tests for dependency
  rewriting, UTC versions, retries, private consumers, invalid inputs, and CLI
  success/failure without unexpected manifest changes.
- `pnpm build` passed and verified 885 runtime/declaration export paths with
  actual nightly package versions.
- `pnpm typecheck` passed, including zero Svelte errors or warnings.
- `pnpm test` passed all 1,457 workspace tests.
- Recursive packing produced all 10 public package archives. Inspection of
  their actual manifests confirmed the shared nightly version and all seven
  internal dependencies pinned to that exact version.
- After reusing the newly committed discovery helper, its output was checked
  against all 10 already-validated manifests and remained identical; final
  tooling tests passed again.
- `actionlint` 1.7.12 reports its unsupported `queue` key. With only that key
  removed from a temporary lint input, workflow expression and shell validation
  passed. The real workflow retains GitHub's documented `queue: max` support.

The local run did not execute browser/E2E tests, GitHub Actions, or npm
publication. Hosted Chromium checks remain required before nightly publishing.
No local source package versions were changed and no registry was written.

## References

- [GitHub scheduled events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
- [GitHub concurrency queues](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)
- [pnpm workspace publication](https://pnpm.io/workspaces#publishing-workspace-packages)
- [pnpm publish tags](https://pnpm.io/cli/publish#--tag-tag)
