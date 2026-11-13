# Reduce repeated work in shared component hot paths

Date: 2026-11-13

## Decision and scope

Optimize `AutocompleteState`, `CalendarState`, and the scroll-shadow helpers in
`@umstack/core`. The Web and Remix integrations consume these helpers; other
adapters have independent implementations and are outside this change. Public
props, exports, styles, examples, selection ownership, and event ordering remain
unchanged, so no playground API or demo changes are needed.

The review covered shared collection/autocomplete state, calendar/date rendering,
scroll-shadow observation, and their Web/Remix consumers. It is a focused
performance review, not a complete component, security, or accessibility audit.
Existing keyed selection, native form synchronization, and disposal seams allow
the optimizations to stay in core without changing adapter APIs.

## Findings and implementation

- Autocomplete previously filtered twice per window and normalized the query for
  every candidate on both passes. Filter once, normalize the query once, and use
  the same result for rows and the total. Active-key recovery also reuses one
  filtered result. Custom filters still receive the original text and query.
- Virtualized autocomplete previously constructed every row before slicing the
  visible window. Group the matching item references, compute group offsets, and
  create row metadata only for visible items/headings. Preserve group order,
  global option positions, overscan, spacer heights, and the full `rows` getter
  used by keyboard navigation. Filtering and grouping still take linear work and
  memory in the number of results; this does not claim constant-time scrolling.
- Calendar grids previously parsed min/max bounds for each cell and repeatedly
  resolved locale and serialized the focused date. Reuse these values within one
  grid calculation and reuse each cell's ISO string for availability checks.
- Scroll-shadow content changes previously disconnected and resubscribed every
  resize target. Retain existing subscriptions, observe new direct children, and
  unobserve removed ones. Keep synchronous updates and disposal. Write the
  `data-scroll` attribute only when the visible edges actually change.

Avoid persistent derived-data caches: mutable owner options, async result
replacement, locale changes, and custom predicates must remain current without
adding a cache invalidation contract.

## Verification

Eight added tests cover filtering work, visible row allocation, group/window
boundaries, changed owner inputs, calendar constraints, retained subscriptions,
and redundant attribute writes. An existing cleanup assertion now expects a
single final resize-observer disconnect.

Temporary test configurations loaded the original core implementations from
`HEAD`, without replacing workspace source. The performance assertions failed
against those implementations: a 1,000-item query performed 4,000 normalization
calls rather than 1,001, an 84-cell calendar read each bound 84 times rather than
once, and unchanged scroll targets/attributes were processed repeatedly. These
are deterministic work-count checks, not browser latency benchmarks.

Final scoped checks passed:

- Core autocomplete/date/layout suites: 37 tests, including all eight additions.
- Web autocomplete, autocomplete behavior, calendar, and scroll-shadow suites:
  44 tests.
- Core typecheck and core build (the latter also completed during the workspace
  build retry).
- Task-owned diff whitespace check.

The full core suite initially passed all 203 tests. A later run passed those same
203 tests but failed a concurrently added, untracked `a11y-css.test.ts` because
its `readFileSync` URL was not a file URL. That file is outside this change.

Broader checks were attempted and are not green:

- Web DatePicker: two existing focus assertions failed, with six tests passing.
  Both failures reproduced with the original core code loaded through a temporary
  test configuration.
- Remix autocomplete/date/layout: all 20 tests failed with the newly installed
  `@remix-run/component` 1.2.0 runtime during concurrent dependency updates. The
  same 20 failures reproduced against the original core code; components receive
  undefined render props before reaching the changed helpers. An earlier
  autocomplete-only run passed 11 tests before the dependency update.
- `pnpm build`: the initial run collided with generated core CSS output; a retry
  built core successfully and then failed on Remix type errors across unchanged
  component files following the runtime upgrade. The export check was not reached.
- `pnpm typecheck`: core passed; the workspace stopped on missing MCP
  `dist/server.js` declarations.
- `pnpm test`: core and CLI passed, but MCP failed its source-payload equality
  check while unrelated Web source was changing, and the recursive run stopped.

The checkout contained extensive pre-existing changes and continued to change
concurrently. Only this decision, the three core helpers, and their three test
files belong to this commit. No dependency, generated output, or adapter migration
changes are included. No browser/E2E tests or video were requested or run; these
internal optimizations have no intended visual change. Native layout and actual
browser performance remain unmeasured.
