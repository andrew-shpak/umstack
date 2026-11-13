# Mobile component presentation and activation

Date: 2026-11-13

## Decision

Keep responsive presentation in each component's shared core stylesheet so the
same rules reach native framework renderers and Web Component wrappers. Audit
all component style families; leave decorative primitives that already scale
unchanged. Preserve existing appearance tokens, public props, desktop size
variants, native form behavior, and explicit dialog placement/scroll options.

Constrain flex/grid children and overlays, wrap long text/actions, and give
tables, code, date segments, tabs, and dense horizontal collections their own
scroll area. Use dynamic viewport bounds and physical safe-area insets for
overlays. Grow compact controls to 2.75rem on coarse pointers and keep editable
text at least 16px without disabling zoom. Virtualized autocomplete retains its
configured row height; its inline popup height is capped at half the viewport.

Use click to activate autocomplete options and calendar dates in Vue, Svelte,
and Angular. Mouse-down only preserves focus where needed. Autocomplete toggles
are named native buttons, and selection restores field focus. Existing Web and
Remix autocomplete already uses click activation.

The playground uses an expandable inline navigator below 768px, with focus,
expanded state, and inertness coordinated with visibility. Code and prop tables
remain locally scrollable, and a constrained long-label Button demonstrates
the shared sizing behavior. Consumer guidance and parity notes describe the
remaining browser and adapter limits.

## Reasoning and boundaries

Automatic minimum sizes, fixed popup widths, small pointer targets, and
mouse-down-only actions prevent otherwise functional components from working
well on phones. Shared CSS avoids six separate responsive implementations.
Local scrolling preserves tab, code, and table structure; wrapping ordinary
content keeps actions visible. Coarse-pointer rules retain compact desktop
controls. Viewport bounds supplement, rather than replace, native anchor
positioning and dialog focus management.

This session does not include the concurrent native-select migration, expanded
component exports, accessibility forwarding, progress changes, dependency
updates, or MCP work in the checkout. In particular, the responsive native
select rules do not constitute ownership or verification of its migration.

## Verification

Core CSS/behavior tests passed (195 tests), including mobile containment,
component-layer placement, overlay bounds, touch sizing, and virtualization
contracts. All 55 mobile CSS contracts also passed against the exact staged
styles in an isolated temporary directory, excluding concurrent CSS additions.
The focused Web autocomplete suite passed (13 tests). Vue and Svelte
activation regressions passed within their package suites (39 and 38 tests in
the latest runs). Earlier focused Vue/Angular typechecks and the playground
typecheck passed before additional concurrent migration edits arrived.

Workspace build/typecheck/test commands were run but did not pass in the shared
checkout. Failures include new Solid component JSX attributes, unresolved
Angular common imports, a Remix runtime/setup mismatch, and Web
dropdown/date-picker regressions in concurrently edited sources. The full Web run
had 649 passing and 3 failing tests; Remix had 271 failures and 3 passing tests.
These results do not establish a clean workspace build or full adapter parity.

No browser, E2E, device, or video run was requested or performed. Source CSS and
jsdom tests cannot verify viewport geometry, touch scrolling, virtual keyboards,
safe-area handling, or native top-layer placement. Those remain the explicit
verification boundary.
