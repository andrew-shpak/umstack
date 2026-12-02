# Agent instructions for `@umstack/core`

Read the [repository instructions](../../AGENTS.md) first. This package owns
framework-independent behavior, shared types, and presentation contracts used by
the Web Components and framework adapters.

## Source map

- `src/types.ts`: shared appearance and component value types.
- `src/css/`: component styles, `--um-*` theme tokens, animations, and preflight.
- `src/index.ts`: public utility/type exports and component CSS imports.
- `src/collection.ts`, `src/autocomplete*.ts`, `src/checkbox-group.ts`, and
  `src/pagination.ts`: shared selection, navigation, and form state.
- `src/date.ts`, `src/date-field.ts`, and `src/calendar.ts`: date parsing,
  segmented fields, and calendar state.
- `src/dialog.ts`, `src/avatar.ts`, `src/upload.ts`, `src/copy-button.ts`,
  `src/toast-timer.ts`, `src/layout.ts`, and `src/ripple.ts`: shared controllers
  and DOM helpers with explicit lifecycle responsibilities.
- `src/number-input.ts` and `src/progress.ts`: NumberInput stepping and range
  percentages (Progress and Slider fill) used by every adapter.
- `src/__tests__/`: behavior and CSS contract tests. `test-support/` contains
  reusable contracts for adapter tests: Pagination, CheckboxGroup, application
  components, media queries, Snippet copy, and disabled Accordion items.
- `src/elements/` and `src/register.ts` retain older custom-element code;
  the full Web Components implementation is in `../web/src/elements/`.
  Check actual imports before changing either implementation.

## Change contracts

- Keep shared logic independent of framework runtimes. Put framework props,
  rendering, and lifecycle bindings in the relevant adapter package.
- Preserve the distinction between controlled values, default values, user
  requests, and owner updates. Read existing callers before changing callbacks.
- Synchronize accepted state and native form values before notifying consumers;
  callbacks may submit the form immediately.
- Keep subscriptions, timers, observers, and DOM listeners disposable so adapters
  can clean them up on unmount or reconnection.
- Preserve keyed selection and disabled-item behavior. Use the existing maps,
  sets, state models, and shared contract fixtures instead of duplicating logic.
- Treat CSS classes, `data-*` selectors, and `--um-*` tokens as cross-package
  APIs. Component rules belong in `@layer components`; preserve theme boundaries,
  logical-direction styles, focus states, and reduced-motion behavior.
- For new styles, update `src/css/index.css`, the imports in `src/index.ts`, and
  the corresponding `package.json` CSS subpath. For public utilities/types,
  update the barrel and any required build entries or export mappings.
- Change source files, not generated `dist/` output. Build configuration uses
  Vite's `rolldownOptions`; declaration emission uses `tsgo`.

## Validation

Run from the repository root:

```sh
pnpm --filter @umstack/core test
pnpm --filter @umstack/core typecheck
pnpm --filter @umstack/core build
```

For a focused test, append its source path, for example
`pnpm --filter @umstack/core test src/__tests__/checkbox-group.test.ts`.
When changing shared behavior, also run the affected adapter tests. CSS contract
tests validate source contracts; jsdom tests do not establish real browser layout
or native top-layer behavior. Follow root guidance for browser verification.

See [component contracts](../../docs/components/),
[style provenance](../../docs/umsystem-style-provenance.md), and the
[parity backlog](../../docs/heroui-parity.md) before changing shared semantics.
