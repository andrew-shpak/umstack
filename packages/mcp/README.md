# @umstack/mcp

A read-only Model Context Protocol server for consuming umstack in another project. It ships component exports and source, framework setup, integration guides, and two portable agent skills. No checkout of this monorepo is needed at runtime.

The server uses stdio. It does not modify the consuming project, install components, call external services, or require credentials. Node.js 24.12+ is required. Package fetching still needs registry access unless the package is already installed or cached.

## Install and connect

Once this package has been published, run it with `pnpm dlx @umstack/mcp@0.1.0`. Configure a client to launch the process; it waits for MCP messages on stdin and keeps stdout reserved for protocol output.

For Claude Code, run from the consuming project:

```sh
claude mcp add --transport stdio --scope project umstack -- pnpm dlx @umstack/mcp@0.1.0
```

Or merge this entry into that project's `.mcp.json`:

```json
{
  "mcpServers": {
    "umstack": {
      "command": "pnpm",
      "args": ["dlx", "@umstack/mcp@0.1.0"]
    }
  }
}
```

For Codex:

```sh
codex mcp add umstack -- pnpm dlx @umstack/mcp@0.1.0
```

Equivalent `config.toml` entry:

```toml
[mcp_servers.umstack]
command = "pnpm"
args = ["dlx", "@umstack/mcp@0.1.0"]
```

These commands follow the [Claude Code MCP documentation](https://code.claude.com/docs/en/mcp) and [Codex MCP documentation](https://developers.openai.com/codex/mcp). Restart or reconnect the client after changing its configuration. This repository change does not publish the package or alter personal client settings.

### Use a local build before publication

From the umstack checkout:

```sh
pnpm install
pnpm --filter @umstack/mcp build
```

Configure the client with command `node` and an absolute path to `packages/mcp/dist/index.js` as its argument. It works from any working directory.

To transfer a build to another project, run `pnpm --filter @umstack/mcp pack --pack-destination /absolute/output/directory`, then run `pnpm add -D /absolute/output/directory/umstack-mcp-0.1.0.tgz` in that project. Configure the client with command `node` and the absolute path to `node_modules/@umstack/mcp/dist/index.js`.

## Tools and resources

| Tool | Arguments | Result |
| --- | --- | --- |
| `list_components` | Optional `query`, `framework`, `category` | Compact component metadata and actual framework availability |
| `get_component` | Required `slug`, `framework` | Export name, public import path, and source files for that adapter |
| `get_setup` | Required `framework` | Package version, peer dependencies, exports, CSS and setup instructions |
| `list_guides` | Optional `query` | Guide titles and exact slugs |
| `get_guide` | Required `slug` | Complete bundled guide |

Framework identifiers: `web`, `remix`, `react`, `vue`, `svelte`, `solid`, `angular`.

Start with `get_setup`, search with `list_components`, then call `get_component` with the returned slug and the same framework. Use `list_guides` for interaction contracts, shared types, theme tokens, and known parity gaps.

The finite read-only resources are `umstack://catalog`, `umstack://setup/<framework>`, and `umstack://guide/<slug>`. The catalog resource contains summaries, not all implementation source. Invalid inputs, unknown slugs, and unavailable implementations produce tool errors.

Availability comes from the package's exported symbols; related subcomponents have their own entries. `documentationStatus` comes from the playground metadata when available and is not a framework parity guarantee. Source files are implementation context, not standalone copy-and-paste components. Use the returned public package import rather than a repository source path. Existing component guides can discuss multiple frameworks; check the chosen adapter's source before applying an example.

## Install the consumer skills

The package contains:

- `dist/skills/umstack-components`: selecting a framework, discovering APIs, shared styling, and Web Components.
- `dist/skills/umstack-remix`: the Remix 3 setup/render split, state, events, forms, and dialogs.

After installing `@umstack/mcp` as a development dependency in a consuming project, copy the complete directories into its skill directory. Use one of these commands, depending on the agent:

```sh
# Codex
mkdir -p .agents/skills
cp -R node_modules/@umstack/mcp/dist/skills/umstack-components .agents/skills/
cp -R node_modules/@umstack/mcp/dist/skills/umstack-remix .agents/skills/

# Claude Code
mkdir -p .claude/skills
cp -R node_modules/@umstack/mcp/dist/skills/umstack-components .claude/skills/
cp -R node_modules/@umstack/mcp/dist/skills/umstack-remix .claude/skills/
```

Review existing directories before copying to avoid mixing versions of a skill. In the source checkout the same directories live under `skills/`. Skill discovery locations follow the [Codex skills documentation](https://developers.openai.com/codex/skills) and [Claude Code skills documentation](https://code.claude.com/docs/en/skills).

Skills work without an MCP connection by inspecting installed exports and declarations. Both skills ask the agent to compare the installed library version with the server's snapshot. Updating the MCP package does not update previously copied skill files.

## Development and verification

```sh
pnpm --filter @umstack/mcp build
pnpm --filter @umstack/mcp typecheck
pnpm --filter @umstack/mcp test
```

The build derives the catalog from public package barrels and manifests, enriches it with playground descriptions, reads local implementation dependencies and component guides, and bundles the root `skills/` directories. It never imports UI runtime modules. Generated content belongs in `dist/` and is excluded from Git.

The existing recursive workspace checks and publish workflow include this package. Rebuild before packing or publishing, and keep the MCP snapshot version aligned with the component release. Tests cover tool/resource discovery, errors, source lookup, bundled skills, startup outside the repository, and strict NodeNext consumption of the published declarations. They do not verify browser rendering or cross-framework feature parity.
