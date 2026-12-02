# Remove legacy and dead code

A pass for code that nothing can reach. Each item was confirmed by search
and by `tsgo`/`vue-tsc --noUnusedLocals`. `pnpm build`, `pnpm typecheck`
and `pnpm test` stayed as green as the baseline.

## Removed

| Commit | Change |
| --- | --- |
| `6a4cfe6` | Core's original Custom Elements (`src/elements/um-button*`, `um-input`, the `um-modal` family) and `src/register.ts`. No source imports them, since everything uses `packages/web/src/elements/`. The three vite entries only emitted `dist/elements/*`, which no package export exposes. |
| `547754b` | Duplicate `@umstack/core/css/{button,input}` side-effect imports in the React and Angular Button and Input. |
| `b2390a6` | Unused imports in Angular (CopyButton, EmptyState, NavLink, SearchInput, Stat, Stepper, StepperItem, Link, Radio), React, Remix and Solid components. The compilers already dropped them, so emitted JS is unchanged. |
| `82f0eb5` | Write-only private fields in Web `UmAlert`, `UmBreadcrumbItem`, `UmTable` and `UmTextarea`. |
| `14100ea` | Unused Vue API imports in the Vue adapter components. |

## Kept for a decision

- Solid `number-input`, `radio` and `slider` compute `others = omit(props, …)`
  but never spread it. Radio also builds an unused `resolvedDefaultChecked`.
  `autocomplete` and `date-picker` keep unused `LOCAL_KEYS` lists. These look
  like rest-prop forwarding that went missing after the move from
  `splitProps` to `omit`. Restoring it changes rendered attributes.
- Remix `Image` accepts a `fallback` prop and ignores it.
- About 30 Remix components read `const _setup = handle.props.setup ?? {}`
  and never use it. The underscore suggests a deliberate placeholder.
- Vue `NavLink` and `Stepper` call `useId()` without using the result.
  CopyButton and SearchInput keep `const slots = defineSlots<{}>()`.

Svelte was not scanned for unused locals. Its check runs without
`noUnusedLocals`.
