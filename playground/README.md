# umstack playground

An interactive catalog of the workspace's components, with real mounted demos,
API descriptions, and source examples. The existing Vite application is part of
the pnpm workspace; it does not require a separate install or server project.

## Run locally

From the repository root, use the Node and pnpm versions specified in
`package.json`:

```sh
pnpm install
pnpm build
pnpm dev
```

Open `http://localhost:3000`. Package builds supply the generated exports used by
framework demos. If an adapter build fails, resolve that error before relying on
its demo; the catalog's status badges do not certify framework parity.

## Explore components

- Search component names, translated descriptions, or categories. Press `/` to
  focus search. On narrow screens, use **Components** to open navigation and
  **Escape** to close it.
- Choose **English** or **Українська** for the shell, catalog descriptions, and
  API documentation. API identifiers, code snippets, and demonstration fixtures
  retain their original language so the examples remain faithful to their source.
- Choose **System**, **Light**, or **Dark**. Both the shell and inherited component
  theme switch; examples that explicitly scope their own theme keep that scope.
  Preferences persist when browser storage is available.
- Change the preview width to full, tablet (768px), or mobile (375px). The width
  fits within the available page area. This constrains the demo container; it
  does not emulate a device or change viewport media queries.
- Use **Reset demo** to discard input and remount the current example. Changing
  the theme preserves its state; changing the language remounts the page.

The home page distinguishes registered components, mounted previews, and
declared maturity. Counts describe the catalog, not automated test results.

## Verify

```sh
pnpm --filter playground test
pnpm --filter playground typecheck
pnpm --filter playground build
```

The Node tests exercise preference behavior without a browser. Type checking and
builds do not prove touch interaction, visual layout, or native dialog behavior.
Run the repository's browser checks only when requested, as described in
[`AGENTS.md`](AGENTS.md).
