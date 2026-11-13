# Reduce repeated component rendering and interaction work

Date: 2026-11-13

## Scope and decision

This follow-up reviews shared state helpers, Web Components, and the framework
adapters after the earlier autocomplete, calendar, collection, and layout
optimizations. Implement the concrete remaining hot paths below. This is a
targeted source review, not a claim that every component has been profiled.

Public props, exports, CSS, example behavior, event payloads, and selection
ownership are unchanged. No playground API/demo or parity update is necessary.
There are no dependency changes and no intended visual changes.

### Shared segmented date input

`DateFieldState` keeps two number formatters, field labels, and a lazily computed
ten-digit mapping for its current locale. Replace this bounded per-instance cache
when the resolved locale changes, including Unicode numbering-system extensions.
Do not cache dates, selection, or owner options. Reuse a render's resolved hour
cycle and native Date, and avoid constructing calendar dates for time-only ranges.
Web and Remix date controls inherit this optimization through shared core state.

### Web upload file rows

Reconcile rows by File identity and occurrence instead of rebuilding every row
when the list changes. Reuse surviving nodes and their handlers, update removal
indices, and release removed handlers. Per-identity queues retain duplicate File
occurrences. Appending/removing files leaves unaffected controls attached, which
also preserves their focus. Attribute updates use the retained remove-button
references instead of querying the list again.

Reconciliation still takes linear JavaScript work and memory in the selected
files; DOM allocation is proportional to additions. Keep the existing native
file synchronization, events, disabled state, reset behavior, and reconnect
lifecycle. Retained detached buttons must not remove subsequently selected files.

### Framework tabs and autocomplete

React Tab registration depends on its ID and the stable registration functions,
not on the entire changing selection context. ID changes and unmount still
unregister it. React and Solid tab key handlers return before querying the DOM
for keys other than their four supported navigation keys. Navigation continues
to inspect the current DOM order and disabled state.

Svelte Autocomplete normalizes the query once per derived filtering evaluation,
matching the other native adapters. Keep labels, item replacements, and query
updates reactive without a persistent search cache. This preserves its existing
case-insensitive matching rather than adopting core's different filtering API.

## Evidence and verification

Fourteen added runtime tests cover work counts and the affected behavior:
locale/numbering-system changes, hour cycles, upload duplicates and focus,
reset/cancellation/reconnect, tab registration/cleanup, controlled selection,
current callbacks, disabled items, and live autocomplete filtering.

Negative-control runs loaded original source through temporary test
configurations without replacing the working source:

- After initialization, repeated date rendering/input constructed five number
  formatters before the change and zero afterward. Repeated localized input read
  the digit-format accessor ten times before the change and zero afterward.
- Appending to 150 selected files created 151 remove buttons before the change
  and one afterward. Removing one file created 894 HTML nodes before the change
  and zero afterward.
- Five unrelated tab keys previously caused five list scans in both React and
  Solid; now they cause zero. Two React selection updates previously caused six
  registrations for a three-tab list; now they cause zero. Filtering 100 Svelte
  autocomplete items previously normalized the query 100 times; now it does so
  once.

Full workspace tests passed: 1,471 tests across core, Web, Remix, React, Vue,
Svelte, Solid, Angular, CLI, MCP, and playground packages. Workspace typechecking
passed, including zero Svelte/playground errors or warnings. Focused Web and
Remix date-consumer suites also passed. The final workspace build passed and
verified 885 exported runtime/declaration paths. The playground still reports
its large-chunk warning; bundle splitting is outside this change.

These are deterministic work-count and jsdom behavior checks, not measured
browser latency, geometry, native top-layer behavior, or a bundle-size claim.
No browser/E2E run or video was requested or performed for these internal
optimizations. The checkout contained extensive unrelated work, which is excluded
from this change.
