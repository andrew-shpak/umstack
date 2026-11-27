# Publish Angular metadata for every component

Compile the entire Angular adapter with `ngc` in partial mode and enable strict
template checking. Vite reads its runtime entries from the package manifest and
bundles the compiler output. The published declarations come from the same
compilation. This replaces the separate lists of components compiled, bundled,
and copied, while preserving the existing import paths.
[Angular package format](https://angular.dev/tools/libraries/angular-package-format)

Use Angular's generated model outputs for two-way bindings. Class-level
`...Change` properties still support direct subscriptions. A model write emits
for a changed value, including a DatePicker value seeded from `defaultValue`.
Textarea length constraints use native attributes. Tooltip and Popover render
optional arrows through Angular control flow. Tooltip computes the arrow offset
and side from its current inputs.
[Angular model inputs](https://angular.dev/guide/components/inputs#implicit-change-events)

The package tests verify runtime input aliases, outputs, standalone components,
and emitted Angular declarations for all 95 components. Strict consumer
compilation checks the browser fixture and the 61 generated Angular guide
compositions against the emitted package. Chromium tests exercise boxed sizes,
rendered Checkbox colors, one output per state change, Textarea length
attributes, and Tooltip geometry under both themes. Browser behavior coverage
is limited to the components exercised by these and the existing Angular tests.

The workspace build verified 885 package paths. Workspace type checking, 1,682
package tests, 19 tooling tests, and all 638 Chromium tests passed.
