# Onboarding: umstack component library

This page takes you from a fresh checkout to a first change. It links to the details instead of
repeating them.

## 1. What this is

umstack is one set of user interface components for seven targets: Web Components, Remix 3, React,
Vue, Svelte, Solid and Angular. It is for developers who build web applications and want the same
look and behavior in each framework.

How the packages fit together:

```text
@umstack/core      styles, theme tokens, shared behavior, no framework
   ├─ @umstack/web      um-* custom elements
   ├─ @umstack/remix, react, vue, svelte, solid, angular     one adapter per framework
   └─ playground        live catalog of all components
@umstack/mcp       read-only component catalog for coding agents
@umstack/cli       copies two Remix starter templates
```

The styles follow the look of `umsystem-ui`. Sibling web applications are possible users, but nothing
here depends on their code. See the
[cross-project notes](domain-logic/README.md#cross-project-connections).

## 2. Before you start

| Tool | Version | Where it is set |
| --- | --- | --- |
| Node.js | 24.15 or newer; CI tests 24 and 26 | `engines` in [package.json](../package.json) |
| pnpm | the exact version in the file | `packageManager` in [package.json](../package.json) |
| Chromium for Playwright | only for browser tests | `pnpm exec playwright install chromium` |

Install pnpm with its [native installer](https://pnpm.io/installation). An old Corepack cannot start
pnpm 12. You need no database, no Docker and no `.env` file.

## 3. From clone to a running app

1. Get the repository. Ask the project owner for the URL and access, then open a terminal in it.
   **Not run in this check**: we used a clean Git worktree instead of a clone.
2. Install the locked dependencies:

   ```sh
   pnpm install --frozen-lockfile
   ```

   pnpm may say that some packages wait for build approval. You can ignore that.
3. Build every package. The playground uses the built files, so do not skip this step:

   ```sh
   pnpm build
   ```

   The last step checks that each public export has a file.
4. Start the playground:

   ```sh
   pnpm dev
   ```

5. Open [localhost:3000](http://localhost:3000). You should see the component catalog.
   [Getting started](http://localhost:3000/#getting-started) explains how an application uses the
   packages. **The browser part was not run in this check.**

## 4. Tests and checks

Work on one package at a time:

```sh
pnpm --filter @umstack/core test src/__tests__/checkbox-group.test.ts   # one file
pnpm --filter @umstack/core test                                        # one package
```

Before you commit a change that touches several packages:

| Command | What it checks |
| --- | --- |
| `pnpm build` | All packages build and all exports exist |
| `pnpm typecheck` | Types, including the Vue, Svelte and Angular templates |
| `pnpm test` | Unit tests of all packages |
| `node --test scripts/tests/*.test.mjs` | The release and guide scripts |
| `pnpm docs:components --check` | Generated component guides are up to date |

Browser tests are separate: `pnpm test:e2e`. **Not run in this check**, because this repository runs
them locally only on request. CI runs them. Unit tests use jsdom, so they do not prove layout, focus
or native dialogs. [docs/verification.md](verification.md) explains what each check proves.

## 5. Tour of the code

Follow one component, Button, through the layers:

1. [packages/core/src/types.ts](../packages/core/src/types.ts): shared names for size, color and variant.
2. [packages/core/src/css/theme.css](../packages/core/src/css/theme.css): the `--um-*` tokens.
3. [packages/core/src/css/button.css](../packages/core/src/css/button.css): the look, used by every adapter.
4. [packages/web/src/elements](../packages/web/src/elements): the custom elements;
   [register.ts](../packages/web/src/register.ts) registers them.
5. [packages/react/src/button.tsx](../packages/react/src/button.tsx) and
   [packages/remix/src/button.tsx](../packages/remix/src/button.tsx): two adapters to compare.
6. [packages/core/src/dialog.ts](../packages/core/src/dialog.ts): shared behavior that needs more than CSS.
7. [packages/core/test-support](../packages/core/test-support): contracts that every adapter must pass.
8. [scripts/component-examples](../scripts/component-examples): the source of all code examples.
9. [playground/src/registry.ts](../playground/src/registry.ts) and
   [previews.ts](../playground/src/previews.ts): the catalog and its live demos.

Then read the `AGENTS.md` of the package you will change. Each one is a good short guide for people too.

## 6. A typical change, start to finish

Example: add an `outline` variant to Button.

1. Read [docs/components/button/AGENTS.md](components/button/AGENTS.md) and
   [packages/core/AGENTS.md](../packages/core/AGENTS.md).
2. Add the name to `packages/core/src/types.ts` and the styles to `packages/core/src/css/button.css`.
   Use tokens, not fixed colors.
3. Add or extend a test in `packages/core/src/__tests__/`. If adapters need new behavior, put the
   test into a shared contract so that all of them run it.
4. Build core first: `pnpm --filter @umstack/core build`. The adapters read its built files.
5. The adapters take the type from core. Run their tests, and fix any adapter that maps variants itself.
6. Show it: edit `playground/src/registry.ts` and, if it needs a demo, `playground/src/previews.ts`.
7. Change the examples in `scripts/component-examples/`, then run `pnpm docs:components`.
8. Run the checks from section 4. Add a record to [docs/decisions](decisions) with the reason.
9. Commit with a subject like `feat(core): add outline variant to button`.

## 7. Things that surprise people

- **Remix here is not React.** Remix 3 has its own component runtime. Do not import `react` or use
  hooks in `packages/remix`.
- **Build core before anything else.** A stale `packages/core/dist` gives strange type errors in the
  adapters.
- **Native HTML first.** Use a real `button`, `dialog` or `select` when HTML has one. The
  [native HTML audit](components/native-html.md) lists the exceptions.
- **The same component name does not mean the same features.** Check
  [parity notes](heroui-parity.md) before you promise something for a framework.
- **CSS classes, `data-*` attributes and `--um-*` tokens are public.** Renaming one breaks applications.
- **Do not edit `docs/components/<name>/AGENTS.md`.** It is generated.
- **Never edit `dist/`.** It is build output.
- **A new public component needs three places**: `src/index.ts`, the build entry and `exports` in the
  package's `package.json`.
- **TypeScript is version 7**, the native compiler. Run type checks through the package scripts.

## 8. Where decisions live

- [docs/domain-logic](domain-logic/README.md): how each area works now.
- [docs/decisions](decisions): why. The newest records describe the current direction.
- [AGENTS.md](../AGENTS.md) and one `AGENTS.md` per package: working rules.
- [docs/framework-support.md](framework-support.md): supported framework versions.

## 9. Common problems

| What you see | Why | What to do |
| --- | --- | --- |
| The playground cannot resolve `@umstack/...` | The packages are not built | Run `pnpm build`, then `pnpm dev` |
| Type errors in an adapter after you changed core | It reads the old build of core | `pnpm --filter @umstack/core build` |
| Corepack fails to start pnpm | pnpm 12 is a native program | Use the native installer |
| `component-guides` test fails | Examples changed, guides did not | `pnpm docs:components` |

## 10. Access to ask for

Ask the project owner.

| What | What it is for |
| --- | --- |
| Repository access | Cloning and pushing |
| Publishing rights on npm | Only for releases, which run in CI. See [nightly builds](nightly-builds.md) |

---

Checked on 2026-12-23 on macOS (Apple silicon) from a clean worktree: install, build, type check, all unit
and script tests, the guide check, and `pnpm dev` answering on port 3000. Not checked: cloning, the page in
a browser, and the browser tests.
