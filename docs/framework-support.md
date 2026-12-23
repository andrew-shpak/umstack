# Framework support

The supported minimums are the stable releases reviewed on 2026-12-13. The
2026-12-23 refresh moved the development versions and kept these minimums; see
[its record](decisions/2026-12-23-dependency-refresh.md).
These are support baselines, not the earliest versions on which individual
components might run. Older releases and future framework majors are outside
the supported range.

| Adapter | Required runtime | Minimum version | Supported range |
| --- | --- | --- | --- |
| `@umstack/web` | Native browser APIs; no framework peer | — | — |
| `@umstack/remix` | `@remix-run/component` | 1.4.0 | `^1.4.0` |
| `@umstack/react` | `react` and `react-dom` | 19.3.1 | `^19.3.1` |
| `@umstack/vue` | `vue` | 3.5.47 | `^3.5.47` |
| `@umstack/svelte` | `svelte` | 5.61.0 | `^5.61.0` |
| `@umstack/solid` | `solid-js` and `@solidjs/web` | 2.0.5 | `^2.0.5` |
| `@umstack/angular` | `@angular/core` and `@angular/common` | 22.3.3 | `^22.3.3` |

Each adapter's `peerDependencies` is the authoritative installation contract.
A caret range accepts subsequent minor and patch releases in the same major;
it does not claim compatibility with the next major. Solid consumers should keep
`solid-js` and `@solidjs/web` aligned and use the Solid 2 compiler. Use
`@solidjs/web` for the JSX import source and the `render` and `hydrate` APIs.
Keep React and React DOM
on matching releases, and keep the application's Angular packages aligned.
Angular applications should use a compiler at least as new as the library's
compiler; see [Angular's library compatibility guidance](https://angular.dev/tools/libraries/creating-libraries#ensuring-library-version-compatibility).

Remix here means the independent Remix 3 component runtime, not React-based
Remix 2. Install `@remix-run/component` rather than the `remix` meta-package.
Core and Web Components have no framework peers. Their browser requirements
and component coverage are separate from these version ranges; see the
[native HTML audit](components/native-html.md) and [parity notes](heroui-parity.md).

## Contributor toolchain

Use the Node engine and exact pnpm version from the root `package.json`.
Framework development dependencies and the lockfile select the versions used
for local checks and CI. TypeScript 7 is installed as `@typescript/native`
(`npm:typescript@^7`) and provides `tsc`. The maintained TypeScript 6 alias
remains necessary for Angular's compiler, `svelte-check` and the existing
Vue/Svelte declaration tools; installing TypeScript 7 in its place would not
satisfy Angular's TypeScript peer range.

When changing a baseline, update the adapter's peer range, align its development
dependencies and playground runtime, and refresh the lockfile. The playground
displays these ranges directly from the manifests, and the MCP catalog already
embeds their peer requirements during its build.

Run `pnpm install --frozen-lockfile --strict-peer-dependencies`,
`pnpm peers check`, `pnpm build`, `pnpm typecheck`, and `pnpm test`.
Run `pnpm outdated -r` and `pnpm audit` to review dependency freshness and
advisories. The workspace checks validate the locked versions; accepting a
range does not mean every release in that range has been tested. Browser and
E2E coverage require a separate explicitly requested run.
