# Agent instructions for the playground

## Scope and source map

This guide covers `playground/`, the Vite documentation and demo site. Read the [root guide](../AGENTS.md) and the relevant framework guide before changing a mounted example.

- [src/main.ts](src/main.ts) owns hash routing and disposes the active preview before navigation.
- [src/views/getting-started.ts](src/views/getting-started.ts) and [src/views/getting-started.css](src/views/getting-started.css) own the consumer setup guide at `#getting-started`, linked from the home page.
- [src/registry.ts](src/registry.ts) owns component slugs, categories, status, prop tables, and displayed source examples.
- [src/previews.ts](src/previews.ts) maps slugs to live preview renderers and manages preview cleanup.
- `src/*-previews.ts` hold the preview renderers by category (action, form, autocomplete, date, data display, collection, layout, feedback, navigation, overlay); [src/showcase.ts](src/showcase.ts) holds their shared markup helpers.
- [src/views/component-page.ts](src/views/component-page.ts), the other views, and [src/ui.ts](src/ui.ts) render the site using DOM helpers.
- `src/remix-*.tsx`, `src/solid-examples.tsx`, `src/framework-*.ts`, and `src/Svelte*Example.svelte` mount actual adapter demos. [src/framework-catalog.ts](src/framework-catalog.ts) loads the `*-catalog-examples` module of the chosen framework for layout, date, collection, pagination, and hook demos; [src/catalog-example-data.ts](src/catalog-example-data.ts) lists the kinds and holds their shared sample content. [src/umsystem-examples.ts](src/umsystem-examples.ts) and [src/workflow-example.ts](src/workflow-example.ts) cover composed workflows.
- [vite.config.ts](vite.config.ts) configures Svelte, the `solid-*.tsx` compiler include, shared CSS source aliases, and port 3000.

## Component examples

- Keep registry slugs and preview keys aligned. Update props, defaults, status, and code examples against the actual exported adapter API, not assumptions about another framework.
- Add a registry entry and a working preview for new demonstrated components. Keep relevant [component docs](../docs/components) and [parity notes](../docs/heroui-parity.md) synchronized. A rendered code snippet is not an executed framework demo.
- Use the real package/runtime in framework demos. Remix examples must use `@remix-run/component` handles and its lifecycle, with no React APIs. Solid examples must retain the filename pattern selected by Vite.
- Return a cleanup callback from previews that mount framework roots, observers, timers, or listeners. Guard asynchronous imports against navigation away before they resolve; follow the disposed flag pattern in `navigation-previews.ts`.
- Preserve native form submit/reset/validation, keyboard behavior, focus return, and controlled-owner acceptance/rejection in interactive examples. Keep labels and selectors specific enough to distinguish Web and framework versions on the same page.
- Shared visual changes belong in core CSS. Scope playground styles and preserve cascade layers so site resets do not override component styles. Keep the `cssTarget: 'esnext'` setting that preserves native direction selectors for RTL demos.
- Prefer checked-in assets such as [public/avatar-demo.svg](public/avatar-demo.svg) for deterministic image demos.

## Usage instructions

- Keep the getting-started guide and [root README](../README.md) aligned when installation, public imports, CSS setup, CLI commands, or MCP/skill distribution changes.
- Check examples against the target package's manifest and source. Distinguish local checkout/packed-package setup from registry commands that require publication; install the chosen adapter's peer dependencies explicitly.
- Preserve English and Ukrainian guide text. Translate explanations and labels, but keep commands, API identifiers, and executable snippets literal.
- The guide describes component consumption; contributor instructions remain here. Keep the CLI's starter-template scope distinct from the adapter catalog, and keep MCP guidance aligned with its [package README](../packages/mcp/README.md).

## Verification

From the repository root, build the packages before checking demos that import their generated exports:

```sh
pnpm build
pnpm --filter playground typecheck
```

`pnpm --filter playground build` runs the playground's own typecheck and Vite build. It does not rebuild its workspace dependencies. The typecheck includes both `tsgo` and the native Svelte checker; preserve both.

For explicitly requested interactive work, `pnpm dev` starts the site and `pnpm test:e2e` runs the root [Playwright suite](../e2e). Do not launch local E2E or browser automation without a request. `pnpm --filter playground test` runs the Node tests for locale and theme preferences. Report static checks separately from browser verification; a build does not prove pointer reachability, layout, native dialog/popover behavior, or form interaction.

Keep video and playback artifacts for UI changes out of Git (the repository ignores `ui-demos/`). Documentation-only changes do not need a video.
