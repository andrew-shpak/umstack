# Nightly builds

The **Nightly builds** workflow builds the default branch every day at 02:17 UTC.
Maintainers can also select **Run workflow** in GitHub Actions using the default
branch; runs on other branches are skipped. GitHub may delay scheduled runs.

Every run installs the committed lockfile with strict peer checks, prepares a
unique prerelease, then runs the package build/export checks, typechecking, unit
tests, and Chromium E2E tests. A failing check prevents publication.

## Install a nightly

After a successful publication, install both core and the chosen adapter:

```sh
pnpm add @umstack/core@nightly @umstack/web@nightly
```

Replace `@umstack/web` with `@umstack/remix`, `@umstack/react`, `@umstack/vue`,
`@umstack/svelte`, `@umstack/solid`, or `@umstack/angular`, and install its declared
framework peers. The CLI and MCP packages are available as `@umstack/cli@nightly`
and `@umstack/mcp@nightly`.

For reproducible installs, use the exact version from the workflow summary for
all selected umstack packages. Versions follow
`<base>-nightly.<UTC YYYYMMDDHHmmss>.<run ID>.<attempt>`, for example
`0.1.0-nightly.20261113021700.123456789.1`. Run and attempt numbers distinguish
retries. Every public package receives the same version, and published internal
dependencies require that exact nightly version. External dependency ranges
remain unchanged. Nightlies use the `nightly` npm tag; stable `latest` and
prerelease `next` tags are unchanged.

## Workflow setup and artifacts

The workflow must be present on the repository's default branch for scheduling.
Configure the existing `NPM_TOKEN` repository secret with permission to publish
all public packages. Tokens are supplied only to the publishing step.

Before publishing, the workflow uploads package tarballs as
`umstack-nightly-<version>`, retained for 14 days. Download them from the workflow
run to inspect or install a build without the registry. Supply both the core and
adapter tarballs when installing locally. Artifacts remain available if npm
publication fails. Browser reports are retained for seven days.

The workflow changes manifests only in its disposable checkout, after the
frozen install and before building so generated package metadata has the nightly
version. It does not commit versions, update the lockfile, create Git tags, or
create GitHub releases. The `npm-publish` concurrency group serializes publishing
workflows that use that group. npm publishes packages individually, so a registry
failure can leave a partial nightly; only a successful run confirms all packages
were published. Re-running uses a new attempt version.

The schedule and workspace packing behavior follow the official
[GitHub Actions event documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
and [pnpm workspace documentation](https://pnpm.io/workspaces#publishing-workspace-packages).
