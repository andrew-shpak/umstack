# Component accessibility baseline and semantic control naming

Date: 2026-11-13

## Decision

Keep native semantics and existing state/controllers. Add a shared, opt-in CSS
subpath for keyboard focus and forced-colors support, included by the aggregate
CSS and core runtime. Do not assign interactive roles to decorative components.

Forward author names to semantic controls and merge description ID references
with component-generated help and error text. Keep forwarding synchronous for
Web attribute updates. Use each framework's stable IDs for labels where
available and native Angular input aliases for the equivalent public inputs.

Attach tooltip descriptions to focusable descendants with a disposable shared
binding so dynamically rendered buttons retain existing application help.

## Boundaries and tradeoffs

The change spans core, all six framework adapters, Web Components, CLI examples,
and playground documentation/examples. It does not replace adapter-specific
interaction implementations or claim full cross-adapter parity. Author-supplied
labels remain essential for icon-only controls and application-specific names.
The CSS baseline is imported once by the aggregate/runtime, avoiding duplication
across every component stylesheet; selective CSS consumers import it explicitly.

Preserve concurrent dependency, component-expansion, localization, mobile-style,
and Angular-audit work in this shared checkout. Commit only task-owned hunks.

## Verification

Focused accessibility regressions pass: core 5, Web 18, React 5, Vue 5,
Svelte 5, and Solid 4 (42 checks). The three new Remix regressions passed before
the concurrent Remix runtime upgrade began changing component signatures.
React/Vue/Svelte typechecks, Angular compiler/build, and CLI build also passed.
A full workspace typecheck passed earlier in the session; later workspace
build/typecheck/test attempts were affected by ongoing runtime/dependency and
adapter work (Remix API signatures, Web focus tests, and Angular navigation).
No browser, E2E, screen-reader, or native forced-colors verification was requested
or run; Angular type/build checks do not validate mounted templates. These limits
are documented in `docs/components/accessibility.md`.
