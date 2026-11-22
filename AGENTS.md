# Agent instructions for umstack

## Scope and package guides

This is a pnpm workspace for a shared component system, framework adapters, Web Components, a CLI, and a playground. Read this file and the relevant package's `AGENTS.md` before editing. Package guides describe the actual implementation and any migration gaps; do not assume every adapter has the same component coverage or behavior.

Read `docs/components/<slug>/AGENTS.md` before working on a public component. These guides link the source and include an example for each framework. Edit the examples in [scripts/component-examples/](scripts/component-examples/) and regenerate the guides with `pnpm docs:components`. Use the [media query and reduced motion guide](docs/hooks.md) for framework-native lifecycle examples.

| Directory | Responsibility and local guidance |
| --- | --- |
| `packages/core/` | [Shared types, CSS, and behavior helpers](packages/core/AGENTS.md) |
| `packages/web/` | [Custom Elements for vanilla HTML/JS](packages/web/AGENTS.md) |
| `packages/remix/` | [Remix component adapter](packages/remix/AGENTS.md) |
| `packages/react/` | [React adapter](packages/react/AGENTS.md) |
| `packages/vue/` | [Vue adapter](packages/vue/AGENTS.md) |
| `packages/svelte/` | [Svelte adapter](packages/svelte/AGENTS.md) |
| `packages/solid/` | [Solid adapter](packages/solid/AGENTS.md) |
| `packages/angular/` | [Angular adapter](packages/angular/AGENTS.md) |
| `packages/cli/` | [Component-copying CLI](packages/cli/AGENTS.md) |
| `playground/` | [Live examples and API reference](playground/AGENTS.md) |

## Shared rules

- Prefer native HTML controls in every adapter wherever the component contract permits it. Use ARIA composites only for behavior HTML does not supply. See the [native HTML audit](docs/components/native-html.md) for foundations and exceptions.

- Use **pnpm**, with the version in [package.json](package.json). Respect its Node engine requirement.
- Use **tsgo** for TypeScript checks and declaration emit, through package scripts. Keep the framework-specific Vue/Svelte compiler tooling used by those scripts.
- **Remix is not React.** In `packages/remix/` and Remix examples/templates, never import `react`/`react-dom` or use React hooks. Use `@remix-run/component`, its handle lifecycle, and individual `@remix-run/*` packages rather than the `remix` meta-package. Other adapters use their own framework APIs.
- Keep shared styling and reusable state/controller logic in `packages/core/`; preserve the CSS classes, `data-*` attributes, and `--um-*` theme properties consumed by adapters. Core must not depend on an adapter or framework runtime.
- Consult the target source and exports before choosing an implementation pattern. Some adapters still mix native elements with older Custom Element wrappers; do not copy a legacy pattern into a new component without checking the local guide.
- Keep native form behavior, controlled/uncontrolled ownership, keyboard interaction, accessible names, focus restoration, and cleanup intact when changing components.
- Edit source, not `dist/`, `.svelte-check/`, `.svelte-kit/`, or test/browser output. Do not reorganize flat component files merely to add guidance.

## Component changes

1. Read the relevant package guide, component source, shared core types/styles/helpers, and existing tests.
2. Update the component and its public props/types. Keep `src/index.ts`, package export subpaths, and build entries aligned when adding a public component.
3. If sharing behavior across adapters, reuse core helpers and check the affected consumers. Component availability is not proof of feature parity.
4. Update [playground/src/registry.ts](playground/src/registry.ts) for public API/examples and [playground/src/previews.ts](playground/src/previews.ts) for live demos. Keep relevant [component docs](docs/components) and [parity notes](docs/heroui-parity.md) accurate.
5. Run focused existing checks for the affected package. For cross-package or export changes, run the workspace checks below. Do not add tests that merely duplicate documentation.

## Verification

Run these from the repository root:

```sh
pnpm build       # Recursive package builds, then scripts/check-package-exports.mjs
pnpm typecheck   # Builds core first, then runs package typecheck scripts
pnpm test        # Runs packages with a test script
```

For targeted work, build core first when consumers need its generated exports: `pnpm --filter @umstack/core build`. Use the package guide for the actual available build/typecheck/test commands; some adapters have no test runner.

The playground development command is `pnpm dev` (port 3000). Run local E2E or browser automation only when explicitly requested; the existing command is `pnpm test:e2e`. A build, typecheck, or jsdom test does not establish browser layout or native top-layer behavior. See [verification notes](docs/verification.md); dated checkpoints describe past runs, not current proof.

## Session completion

- Preserve unrelated staged, modified, and untracked work, including other agents' files. Stage only task-owned changes.
- Record substantive feature/fix decisions under `docs/decisions/`, including reasoning, affected boundaries, and verification limits.
- Commit completed task-owned changes in each affected repository. Coordinate shared-index commits with other agents, avoid empty commits, and do not push unless requested.
- Do not add `Co-Authored-By: Codex` trailers. Report checks actually run and any remaining gaps.
