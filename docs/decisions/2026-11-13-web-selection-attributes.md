# Share Web Component selection attribute parsing

## Decision

Use one internal `attributes.ts` helper for JSON string-array attributes in
Web collections, accordions, checkbox groups, and autocomplete. Keep this at
the Web adapter boundary: parsing HTML attributes is not shared component
state, and other framework adapters already receive typed values.

Preserve the distinction between a missing attribute (`undefined`) and a
present but malformed, non-array, or empty attribute (`[]`). Preserve string
order and duplicate values during parsing; existing state models still own
selection normalization. Callers retain their existing default-value and
attribute-removal behavior.

Build one selected-key `Set` per autocomplete row rebuild. Membership checks
no longer repeatedly copy/deduplicate the selected-key list and scan it for
every visible row. The Set is local to the rebuild, so later owner updates
cannot leave a stale selection cache.

## Verification

- Focused Web tests: 57 tests across selection attributes, autocomplete
  behavior, collections, checkbox groups, and accordions passed.
- `pnpm --filter @umstack/web typecheck` passed.
- `pnpm --filter @umstack/web build` passed.
- New regressions cover missing versus malformed values, mixed arrays,
  preserved order/duplicates, per-component removal semantics, and rendered
  selection/callback updates in an 80-row multi-select list.

No public props, exports, visual layout, or interaction semantics change.
These checks use jsdom and static compilation; no browser/E2E verification
was requested or performed for this internal refactor.
