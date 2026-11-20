# Honor React 19 ref cleanups in the React adapter

Date: 2026-11-20

## Decision

Twelve React components (Accordion, AlertDialog, Autocomplete, DatePicker,
Drawer, Dropdown, Input, Modal, Popover, ScrollShadow, Tabs, Tooltip) forwarded
the consumer's `ref` with hand-written merge code that discarded a callback ref's
return value. React 19 lets a callback ref return a cleanup that runs on detach
instead of a `null` call; the adapter dropped that cleanup and called the
consumer with `null` instead.

Replace the twelve copies with one internal `mergeRefs` helper
(`packages/react/src/merge-refs.ts`, not exported from the package). It updates
the component's internal ref and the consumer's ref, and on detach runs the
consumer's cleanup when one was returned, otherwise calls it with `null` or
clears an object ref. Consumers whose refs return nothing see the same calls as
before. This also removes the `MutableRefObject` and `any` casts.

Tabs, Radio, and Accordion render `<Context value>` instead of
`<Context.Provider>`, the React 19 form.

## Boundaries

Ref callbacks are still created on each render, so a consumer's ref detaches and
reattaches on re-render, as it did before. Stabilizing their identity would be a
behavior change and is out of scope. No React version changed; React 19.3.1 is
already the baseline.

## Verification

`tests/ref-merging.test.tsx` mounts Accordion and ScrollShadow under StrictMode
with cleanup-returning, plain callback, and object refs, and checks the internal
ref still works. Two of its seven tests fail against the old forwarding code.
`pnpm --filter @umstack/react` build, typecheck, and test pass (29 tests). The
other ten components share the helper but are not mounted by these tests.
