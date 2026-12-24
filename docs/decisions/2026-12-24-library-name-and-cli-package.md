# Keep the UMStack name and publish the CLI as @umstack/cli

Date: 2026-12-24

## Decision

The owner keeps the library name **UMStack** and renames the CLI package from `library-cli` to
`@umstack/cli`. The rename happens before the first publish, because a package name cannot be
changed afterwards without deprecating the old one.

## Reasoning

- The `um` prefix is already the public contract: `um-*` elements, `--um-*` tokens, and the
  `@umstack/*` scope.
- Every published package now shares one scope, so scope-level npm access, trusted publishing, and
  registries that require a scope cover the CLI too.

## Boundaries

- The executable is still `library`. `npx @umstack/cli add counter` works because the package has a
  single binary, so its name does not have to match the package.
- The private root package is still named `library`.
- Earlier decision records and plans keep the old name as history.
- Whether the `@umstack` scope is available on npm has not been checked.
