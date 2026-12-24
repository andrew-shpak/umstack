# umstack

A shared component system for Web Components, Remix 3, React, Vue, Svelte,
Solid, and Angular. The pnpm workspace contains shared CSS and behavior helpers,
framework adapters, a live component playground, a template CLI, and an MCP
server with portable agent skills.

Components favor native HTML controls and share theme tokens and visual states.
Check the chosen adapter's exports and [parity notes](docs/heroui-parity.md):
component availability and catalog status do not guarantee identical behavior
across frameworks.

New to the repository? Follow the [onboarding guide](docs/onboarding.md).

## Run the playground

Use the **Node.js** engine and **pnpm** version specified in
[package.json](package.json). From the repository root:

```sh
pnpm install
pnpm build
pnpm dev
```

Open [localhost:3000](http://localhost:3000), then choose
[Getting started](http://localhost:3000/#getting-started) for installation and
usage instructions. The catalog includes API tables, code samples, and live
previews where available. Package builds provide the generated exports used by
the playground; `pnpm dev` alone does not build them.

## Packages

| Package | Purpose | Guide |
| --- | --- | --- |
| `@umstack/core` | Shared types, behavior helpers, CSS, and theme tokens | [Core](packages/core/AGENTS.md) |
| `@umstack/web` | `um-*` custom elements for HTML and JavaScript | [Web Components](packages/web/AGENTS.md) |
| `@umstack/remix` | Remix 3 components using `@remix-run/component` | [Remix](packages/remix/AGENTS.md) |
| `@umstack/react` | React adapter | [React](packages/react/AGENTS.md) |
| `@umstack/vue` | Vue adapter | [Vue](packages/vue/AGENTS.md) |
| `@umstack/svelte` | Svelte adapter | [Svelte](packages/svelte/AGENTS.md) |
| `@umstack/solid` | Solid adapter | [Solid](packages/solid/AGENTS.md) |
| `@umstack/angular` | Angular adapter | [Angular](packages/angular/AGENTS.md) |
| `@umstack/cli` | Copies the Remix `counter` and `toggle` starter templates | [CLI](packages/cli/AGENTS.md) |
| `@umstack/mcp` | Read-only component discovery, source, and integration guidance for agents | [MCP](packages/mcp/README.md) |
| `playground` | Interactive component catalog and usage guide | [Playground](playground/AGENTS.md) |

## Use components in an application

Install `@umstack/core`, the adapter for your framework, and that adapter's peer
dependencies. Inspect its `package.json` for the supported peer versions. Inside
this workspace, depend on local packages with `workspace:*`.

See [framework support](docs/framework-support.md) for the current stable
minimum versions, supported major ranges, and toolchain requirements.
The Solid adapter uses Solid 2. Install both `solid-js` and `@solidjs/web` and
set `jsxImportSource` to `@solidjs/web` in the consuming application.

The [NextUI v2 style comparison](docs/nextui-v2-styles.md) maps the shared
styles to the upstream recipes and describes the visual browser coverage.

For another project before registry publication, build and pack the packages.
This example prepares Web Components and their core dependency:

```sh
# In this repository
pnpm --filter @umstack/core build
pnpm --filter @umstack/web build
mkdir -p /tmp/umstack-pack
pnpm --filter @umstack/core pack --pack-destination /tmp/umstack-pack
pnpm --filter @umstack/web pack --pack-destination /tmp/umstack-pack
```

Then run in the consuming application:

```sh
pnpm add /tmp/umstack-pack/umstack-core-0.1.0.tgz /tmp/umstack-pack/umstack-web-0.1.0.tgz
```

After the packages are published to your configured registry, the equivalent is
`pnpm add @umstack/core @umstack/web`. For another adapter, pack or install its
package instead of `@umstack/web`, along with its framework peers. These
instructions do not establish that a registry release is available.

For prerelease testing, see [nightly builds](docs/nightly-builds.md) for the daily
build schedule, npm `@nightly` channel, and downloadable package artifacts.

### Web Components

In an application's browser entry, with a bundler that supports CSS imports:

```ts
import '@umstack/web'
```

The root entry registers the `um-*` custom elements and loads shared CSS. Use the
elements in your HTML:

```html
<um-button color="primary" type="button">Save changes</um-button>
```

Importing an individual class subpath does not perform the root entry's global
registration. See the [Web Components guide](skills/umstack-components/references/web-components.md)
for selective registration, events, and rich property values.

### Framework adapters

Use the adapter matching the application's runtime and install its declared peer
dependencies. Public component subpaths such as `@umstack/remix/button` expose
adapter components; inspect the selected adapter's declarations and examples
before wiring props or lifecycle hooks. See the package guides above.

Remix uses `@remix-run/component`, with `jsxImportSource` configured for that
runtime. Its component lifecycle differs from React. Follow the
[Remix guide](packages/remix/AGENTS.md) and the installed runtime version rather
than applying React hooks or a React renderer to Remix components.

## Shared CSS and themes

For framework adapters, import `@umstack/core/css` once from the application
entry. The complete stylesheet includes theme tokens, animations, and component
styles. The optional reset is a separate `@umstack/core/css/preflight` import.

Select a theme on the document or a scoped container:

```html
<html data-theme="dark">
```

Both `data-theme="light"` / `data-theme="dark"` and `.light` / `.dark` are
supported. Customize the `--um-*` properties consumed by your components. See
[shared styling](skills/umstack-components/references/styling.md) for selective
CSS imports, cascade layers, and token overrides, and
[style provenance](docs/umsystem-style-provenance.md) for attribution.

## CLI templates

The CLI copies two Remix starter templates, `counter` and `toggle`. It is not an
installer for the entire component catalog.

```sh
# In this repository
pnpm --filter @umstack/cli build
node packages/cli/dist/index.js list
node packages/cli/dist/index.js add counter toggle --output /tmp/umstack-example
```

For your app, run the built executable by absolute path from that project's
directory and choose its output directory. Existing files are skipped. The CLI
prints required dependencies; install them separately.

## MCP and agent skills

Build the read-only server locally with `pnpm --filter @umstack/mcp build`, then
configure your MCP client to run `node` with the absolute path to
`packages/mcp/dist/index.js`. Start with `get_setup`, find components with
`list_components`, and request the selected framework's source and public import
path with `get_component`.

The package also distributes `umstack-components` and `umstack-remix` skills.
Copy their complete directories into the consuming project's `.agents/skills/`
for Codex or `.claude/skills/` for Claude Code. In this checkout they live under
[skills/](skills/); packed builds include them in `dist/skills/`. Keep copied
skills, the MCP snapshot, and installed components aligned with the same release.
See the [MCP README](packages/mcp/README.md) for client configuration, installation,
and all available tools. The server supplies guidance and does not modify apps.

## Development and verification

Run checks from the repository root:

```sh
pnpm build       # Package builds and public export validation
pnpm typecheck   # Core build, then package TypeScript/framework checks
pnpm test        # Tests in packages that define a test script
```

For focused work, use the affected package's guide and build core first when
generated exports are required. A successful build or jsdom test does not verify
browser layout, focus, or native dialog behavior. Run `pnpm test:e2e` only for
explicitly requested browser verification; see [verification notes](docs/verification.md).

Read [AGENTS.md](AGENTS.md) and the package guide before contributing. Keep shared
behavior and styling in core; update public exports, catalog examples, and
component documentation together. Record substantive decisions in
[docs/decisions/](docs/decisions/), and preserve unrelated work when committing.

Package manifests declare the MIT license. Retain third-party notices described
in the [style provenance](docs/umsystem-style-provenance.md).
