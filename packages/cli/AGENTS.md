# Agent instructions for the CLI

## Scope and source map

This guide covers `packages/cli/`, published as `library-cli` with the `library` executable. Read the [root guide](../../AGENTS.md) first.

- [src/index.ts](src/index.ts) parses `add`, `list`, and `-o`/`--output`, copies files, and prints required peer dependencies.
- [src/registry.ts](src/registry.ts) defines `RegistryEntry` and embeds the component source templates. The registry currently contains `counter` and `toggle`; it is not the full adapter catalog.
- [vite.config.ts](vite.config.ts) builds an ES module Node executable, externalizing `node:` imports. Preserve the executable shebang in the entry source.
- [package.json](package.json) declares the binary, build/check scripts, and published `dist` files.

## Adding or changing templates

- Add entries to the CLI registry, not the playground registry. Each entry needs a unique name, description, output filenames/content, and required dependencies.
- Templates target Remix. Import from `@remix-run/component`, use a `Handle` and a render closure, and update mutable state through `handle.update()`. Never emit React imports or hooks.
- Template code is stored in strings: TypeScript checking the CLI does not typecheck the generated component. Check generated code separately when changing its behavior; preserve literal template syntax when editing nested strings.
- Keep `add` non-destructive: existing files are skipped. Preserve the default `components` directory, explicit output handling, unknown-component errors, and dependency deduplication.
- `add` prints dependency requirements; it does not install dependencies or modify a consumer's package manifest. Keep help text consistent with actual arguments.
- Use temporary directories for copy-command verification so checks cannot overwrite repository or consumer files. Do not run an installation or registry publish as a smoke test.

## Verification

From the repository root:

```sh
pnpm --filter library-cli typecheck
pnpm --filter library-cli build
node packages/cli/dist/index.js list
```

There is no package test script. For parser/template changes, exercise `add` in a temporary directory, inspect the generated files, and repeat it to verify existing-file skips. Test missing/unknown names and custom output paths when those branches change. A successful CLI build alone does not validate generated components or every adapter.
