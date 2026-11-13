# Index collection order at the shared state boundary

Date: 2026-11-13

## Decision

Keep an ordered key array and key-to-position map in `CollectionState`, rebuilt
alongside the existing item map in `update`. Range selection now resolves its two
endpoints through map lookups instead of copying every key and scanning the
collection twice for each request. Updating still takes linear work, while range
endpoint lookup is constant-time and traversing the range remains proportional
to its length. The extra array and map consume linear memory.

This cache belongs to the existing explicit update boundary: it does not depend
on DOM mutation, filter callbacks, or time. Duplicate keys preserve the original
Map behavior: first insertion determines order, last item determines metadata.
Reordering, replacement, and removal rebuild all three structures together.

Reuse that key array for select-all. Construct maps and range baselines directly
without intermediate tuple/filter arrays. Selection equality checks reuse the
already unique public selection instead of building another set, and single
selection stops after finding its first registered key.

## Boundaries

The review covered shared collection, autocomplete, checkbox group, native select,
calendar, and date-field state. This change is limited to collection state; other
helpers retain their existing live-option behavior. Web listbox/menu and Remix
collection/autocomplete consumers inherit it without adapter-specific copies.
No public props, exports, CSS, displayed examples, selection ownership, callback
ordering, disabled-key rules, or native form behavior change. There is no
intended visual change, so no playground/demo change is needed.

## Verification

- `pnpm --filter @umstack/core test`: 210 tests passed.
- `pnpm --filter @umstack/core typecheck`: passed.
- `pnpm --filter @umstack/core build`: passed.
- Web collection, listbox, and menu suites: 39 tests passed.
- Remix collection and autocomplete suites: 24 tests passed.
- Three added regression cases cover update invalidation, duplicate-key ordering
  and metadata, empty-string keys, controlled ordering, and iterable baselines.

The complexity improvement follows from removing the full-key materialization
and endpoint scans; it is not a measured browser-latency claim. No browser/E2E
run was requested or performed. The checkout contains extensive unrelated work;
this decision and the collection source/test are the only files in this change.
