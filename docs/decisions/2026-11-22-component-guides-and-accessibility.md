# Check component guidance against exports and accessibility against live states

Component agent guides live under `docs/components/<slug>/AGENTS.md` so the flat
adapter source layouts stay intact. Each guide links the adapter instructions,
the actual implementation, and an integration example for all seven frameworks.
Compound parts link to the example that shows their required parent and sibling
components together. The maintained examples live in `scripts/component-examples/`.

The guides and the MCP catalog share source export discovery, including wildcard
barrels. The guide check runs in the common CI workflow and reports missing
examples or stale output. Examples use the Web Components integration when an
adapter lacks an export or its legacy Angular build lacks template metadata.
The Angular sections retain links to the provider's source where one exists.

Select adds explicit accessible naming and merges author descriptions with local
help or errors at the native control across all seven adapters. The Angular
entry uses the existing partial-compilation path so those inputs reach consumer
templates. React and Solid tabs use an enabled initial selection, explicit
selection state, and native button types safe inside forms. Controlled owners
retain selection ownership, with an enabled tab available for keyboard entry.

Playground links use native hash navigation. After a route changes, focus moves
to the rendered main landmark. Search keeps a mounted status region and retains
desktop focus when Escape clears the filter. Browser assertions exercise keyboard
entry, modifier-open, status feedback, the preview width and reset controls, and
Select descriptions and form values. The axe scans cover the catalog, guide,
open mobile navigation, and open modal in real Chromium. Manual screen-reader
testing and complete WCAG conformance remain outside automated verification.
[Playwright accessibility testing](https://github.com/microsoft/playwright/blob/main/docs/src/accessibility-testing-js.md)

Verification passed for 100 guide files, 885 package export paths, the workspace
typecheck, 1,587 package tests, 19 tooling tests, and all 634 Chromium tests in
a full rerun after the builds completed. Generated examples passed the applicable
framework type and template checks, including Angular ahead-of-time compilation.
