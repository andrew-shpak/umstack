# Consumer setup guidance in the playground and root README

Date: 2026-11-13

## Decision

Add a root README and an English/Ukrainian consumer guide at the playground's
`#getting-started` route, reachable from the home page. Document local workspace
setup, adapter selection, package installation, Web Components, shared styling,
the limited CLI templates, and MCP/agent-skill setup. Keep contributor guidance
in `AGENTS.md` and link to detailed package documentation from the README.

Use native links, tables, and disclosure elements for the guide. Render snippets
as text with the existing DOM helper, and scope the guide's CSS to its own
elements. Keep the route outside the component registry: instructions are not a
component or live preview and should not affect catalog counts. Dispose the
previous preview through the existing router before rendering the guide.

## Reasoning and boundaries

The user requested agents, playground usage instructions, a top-level README,
and a commit. Two agents prepared the guide and README; the parent integrated,
reviewed, and verified the changes. Framework APIs differ, so the documentation
distinguishes adapter availability from feature parity and local tarballs from
registry commands that require publication. Toolchain requirements point to
the root manifest rather than duplicating versions being changed concurrently.

The guide supports the current language selection and shared theme variables.
It uses the document language already set by the playground, and does not create
another preference store. Vite's client declarations cover its CSS import.

This change adds no dependencies and does not publish packages, configure a
personal MCP client, install skills, or alter component implementations. A draft
Remix rendering example was removed after it failed against a concurrent
runtime upgrade; the guide directs consumers to the adapter's declarations
and matching runtime instead of shipping that unverified example.

## Verification

- Focused `tsgo` check of the new guide and Vite declarations passed.
- An isolated Vite production build of the guide and stylesheet passed.
- Node/jsdom smoke checks passed for English/Ukrainian rendering and repeated
  rendering, all seven adapters, native disclosures, keyboard-focusable code
  blocks, back links, literal snippets, and MCP/skill instructions.
- Checked README and maintainer-guide local links, code fences, package names,
  and commands against the source and manifests.
- Core and Web package builds passed while refreshing generated declarations.
- The full playground build was attempted but blocked by concurrent adapter
  work: missing generated application-component exports and a Remix runtime/API
  mismatch. The new guide passed its separate checks after adding CSS types.
- The existing playground test run passed 7 of 8 tests; catalog translation
  coverage failed on a concurrently changed Select description. This task does
  not change the component registry or its translations.

No browser, local E2E, or video recording was requested or run. DOM and build
checks do not establish browser layout, focus navigation, or visual behavior.
Unrelated staged, modified, and untracked work is excluded from this commit.
