# Adapter parity fixes from the December review pass

A review of the screened candidate queue, plus a comparison of each adapter
against the hardened Web and Remix implementations, found behavior that the
React, Vue, Svelte, Solid, and Angular adapters had not caught up on. Most fixes
move logic into a shared core helper, or reuse one, so the adapters cannot drift
apart again.

## Changes

| Commit | Area | Change |
| --- | --- | --- |
| `0de992f` | CLI | `add` resolves every name before writing, so an unknown name no longer leaves a partial copy. Unknown commands exit 1. A missing `-o`/`--output` value is an error, `--output=<dir>` is accepted, and repeated names are copied once. Help examples use `npx library-cli`. |
| `f5a24f2` | Core | `formatFileSize` promotes values that round up to the next unit (1048575 B shows as 1 MB, not 1024 KB). `triggerRipple` also removes its span on `animationcancel` and after its duration, because an ancestor's `[data-disable-animation]` suppresses `animationend`. |
| `69c1e7b` | NumberInput | New core `stepNumberValue`/`decimalPlaces` helpers, used by all seven adapters. React, Vue, Svelte, Solid, and Angular now keep the value's decimals (1.25 + 1 = 2.25) and step from 0 instead of jumping to `min`. React reports each press once. |
| `0296ee9` | InputOTP | In React, Vue, Svelte, Solid, and Angular, paste and Backspace no longer edit a read-only code, and pasted text with no digits no longer erases the code. |
| `74babcf` | Upload (React, Solid) | Both use core `selectUploadFiles` and `formatFileSize`. Dropped files respect `accept`, and a rejected single-file replacement keeps the current file. Sizes of 1 TB or more format correctly. Remove buttons have the accessible name `Remove <file>`, and a disabled dropzone does not enter the drag state. Behaviour change: `maxSize={0}` and `maxFiles={0}` are now real limits (every file is rejected), as in Web and Remix; before, 0 meant no limit. |
| `3b5828f` | Textarea | React, Solid, and Angular no longer render the clear button on disabled or read-only fields. React reports a clear once. |
| `f83a4cc` | Slider | All adapters except Web divided by `Math.max(max - min, 1)`, which under-filled sub-unit ranges. They now use core `progressPercent`. |
| `40f7e5b` | Snippet | Web, React, Vue, Svelte, Solid, and Angular ignore a missing or denied Clipboard API instead of raising an unhandled rejection. Each copy restarts one reset timer, and a pending timer is cleared on teardown. A moved Web `um-snippet` keeps its content. |
| `3ae6705` | Chip | The close button of a disabled chip is natively disabled in Web, React, Vue, Svelte, Solid, and Angular. CSS `pointer-events` only blocked pointer input. |
| `a5f7ebf` | Accordion | Disabled native `<details>` items in React, Vue, Svelte, Solid, and Angular are `aria-disabled`, leave the tab order, and cancel the summary activation click. React items without `itemKey` keep a stable `useId` key instead of a new random key on every render. |

The shared test helpers `core/test-support/snippet-contract.ts` and
`core/test-support/accordion-disabled.ts` apply the same assertions to each
adapter. The Web package's `rootDir` excludes `core/test-support`, so its
Snippet test mirrors the contract inline.

## Verification

Each regression test was run against the previous source and failed. It passed
after the fix. Angular tests run against `dist`, so each Angular check rebuilt
the package. After the last code change, these passed from the repository root:

```sh
pnpm build      # includes the package export check: 885 entries verified
pnpm typecheck
pnpm test       # core 235, web 711, remix 322, angular 132, vue 94, solid 85,
                # svelte 82, react 62, cli 18, mcp 15, playground 10
```

These checks run under jsdom and Node. Browser layout, top-layer behavior, and
real clipboard permissions were not exercised. Playwright E2E was out of scope.
React handles `dragenter` at continuous priority, so its test dispatches the
event inside `act()`. `flushSync` does not flush that update.

A clipboard write that resolves after teardown can still start one short
reset timer. That timer fires once, harmlessly, and has no test.

## Left as product decisions

- InputOTP in the framework adapters stores a compact digit string, so a digit
  typed into a later empty cell moves to the first free cell. Keeping cell
  positions would change the value format.
- The MCP catalog bundles flat `docs/components/*.md` guides, but not the
  per-component `docs/components/<slug>/AGENTS.md` guides.
- `list_components` with a whitespace-only `category` returns no results, and
  `server.test.ts` asserts that behavior.
- `paginationItems` with `boundaries: 0` shows no ellipsis before or after the
  sibling window.
