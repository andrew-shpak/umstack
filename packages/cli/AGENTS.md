# Agent instructions for the CLI

## Scope and source map

This guide covers `packages/cli/`, published as `@umstack/cli` with the `library` executable. Read the [root guide](../../AGENTS.md) first.

- [src/index.ts](src/index.ts) parses `add`, `list`, and `-o`/`--output`, copies files, and prints required peer dependencies.
- [src/registry.ts](src/registry.ts) defines `RegistryEntry` and embeds the component source templates. The registry currently contains `counter` and `toggle`; it is not the full adapter catalog.
- [vite.config.ts](vite.config.ts) builds an ES module Node executable, externalizing `node:` imports. Preserve the executable shebang in the entry source.
- [package.json](package.json) declares the binary, build/check scripts, and published `dist` files.

## Adding or changing templates

- Add entries to the CLI registry, not the playground registry. Each entry needs a unique name, description, output filenames/content, and required dependencies.
- Templates target Remix. Import from `@remix-run/component`, use a `Handle` and a render closure, and update mutable state through `handle.update()`. Never emit React imports or hooks.
- Template code is stored in strings: TypeScript checking the CLI does not typecheck the generated component. Check generated code separately when changing its behavior; preserve literal template syntax when editing nested strings.
- Keep `add` non-destructive: existing files are skipped. Every requested name is resolved before anything is written, so one unknown name leaves the output untouched. Preserve the default `components` directory, explicit output handling (`-o`, `--output`, `--output=<dir>`; a missing value is an error), unknown-component errors, and name/dependency deduplication. Unknown commands exit non-zero; no command, `help`, `-h`, and `--help` print usage.
- `add` prints dependency requirements; it does not install dependencies or modify a consumer's package manifest. Keep help text consistent with actual arguments.
- Use temporary directories for copy-command verification so checks cannot overwrite repository or consumer files. Do not run an installation or registry publish as a smoke test.

## Verification

From the repository root:

```sh
pnpm --filter @umstack/cli typecheck
pnpm --filter @umstack/cli build
pnpm --filter @umstack/cli test
node packages/cli/dist/index.js list
```

The test script builds the executable, then runs Node integration tests in isolated temporary directories. These cover output paths, missing/unknown names, existing-file preservation, repeated requests, dependency deduplication, and filesystem failures. For template changes, also check the generated code itself: copying a template successfully does not validate its compilation or runtime behavior. A successful CLI build alone does not validate generated components or every adapter.
