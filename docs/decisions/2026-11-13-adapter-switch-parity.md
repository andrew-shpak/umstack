# Adapter release review and native Switch parity

Date: 2026-11-13

## Review and selection

Read the root and all seven adapter guides, public package manifests, Switch
implementations, existing checkbox/reset patterns, shared Switch CSS, and
playground registry/previews. Three agents investigated Angular, React/Solid,
and Vue/Svelte; the coordinator reviewed Web/Remix and integration. This is a
bounded adapter behavior audit, not a claim that all missing component families
or every upstream feature have been implemented.

The reviewed working tree already contained application-component additions,
accessibility work, dependency upgrades, and a Remix runtime migration. Preserve
those changes and their owners. This session changes Switch behavior and docs;
it does not select dependency versions or take over those migrations.

Upstream evidence was checked on 2026-11-13:

| Framework | Relevant source and decision |
| --- | --- |
| Angular | [Official changelog](https://raw.githubusercontent.com/angular/angular/main/CHANGELOG.md) lists stable 22.2.6 and a 22.3 release candidate. Retain stable `model()` and render lifecycle APIs; [model outputs](https://angular.dev/guide/components/inputs#implicit-change-events) are generated automatically. Do not adopt release-candidate APIs or add Angular Forms dependencies for this slice. |
| React | [19.3 release](https://react.dev/blog/2026/09/09/react-19-3), [19.2 release](https://react.dev/blog/2025/10/01/react-19-2), and [19 form APIs](https://react.dev/blog/2024/12/05/react-19) informed the native form/reset focus. Existing ref-as-prop support stays. Activity, ViewTransition, and useEffectEvent do not solve a Switch requirement, so are not added. |
| Solid | [Release notes](https://github.com/solidjs/solid/releases) retain a stable 1.9 line alongside prerelease work. Use the existing signals/lifecycle API and event tuple helper. Do not introduce Solid 2 APIs. |
| Vue | [3.5.45 changelog](https://raw.githubusercontent.com/vuejs/core/v3.5.45/CHANGELOG.md) and [model documentation](https://vuejs.org/api/sfc-script-setup#defineModel). Preserve `modelValue`/`update:modelValue`, explicit controlled ownership, and an independent initial reset default. |
| Svelte | [5.57.3 release](https://github.com/sveltejs/svelte/releases/tag/svelte%405.57.3) and [native checked binding/reset](https://svelte.dev/docs/svelte/bind#input-bind:checked). Use `$bindable` and synchronize the reset binding without a user-change callback. |
| Remix | [Component 1.2 changelog](https://raw.githubusercontent.com/remix-run/remix/main/packages/component/CHANGELOG.md) and the installed component runtime. Keep the individual runtime package and lifecycle cleanup. CSP, frame navigation, and prefetch belong to host applications, not a Switch. The separate runtime migration remains with its owner. |
| Web | Keep the native Custom Element implementation as the reference for checked form values, reset, and read-only activation; no framework runtime is needed. |

Public export inspection also confirms remaining family/subpath gaps for
Calendar, DateInput, MultiAutocomplete, Autocomplete, DatePicker, CheckboxGroup,
and Pagination across subsets of the adapters. A missing subpath is not proof
that no compound export exists: RadioGroup and ToggleButtonGroup can be exported
with their parent family. See the existing parity backlog for broader work.

## Implemented contract

Five adapters disabled read-only inputs and submitted a hidden mirror. That
removed keyboard focus and could submit a value when the whole field was
also disabled. Use one native checkbox instead: guard read-only activation,
preserve checked submission, exempt read-only required validation, and let native
disabled behavior exclude the field.

Solid previously ignored `defaultChecked`; Vue, Svelte, and Angular lacked
complete reset/default behavior. Each adapter now preserves its own ownership
model while restoring initial defaults and respecting canceled resets. Angular
uses the single model-generated output and synchronizes the native input before
notifying. Svelte adds `onValueChange` alongside `bind:checked`. Add helper-text
associations in the six framework adapters.

Remix synchronizes accepted checked state before its value-request callback so
immediate FormData/validity reads cannot observe a rejected selection. React and
Solid preserve native event callback semantics, including the requested checked
state inside `onChange`; they restore rejected controlled state afterward.
These differences are explicit in [the Switch contract](../components/switch.md).

Keep framework-specific lifecycle bindings in adapters. No new shared controller
is needed for the native checkbox's existing state and form submission; callback
ownership and reset bindings differ between frameworks. Shared CSS, public
exports, and component entry points stay stable.

Angular's partial compilation registration for Switch is coordinated with the
concurrent application-components build infrastructure. Mounted Angular tests
exercise compiled output; plain TypeScript checking cannot verify signal input
metadata or output duplication.

## Verification

Added 40 passing Switch regressions: Angular 8, React 6, Solid 6, Vue 7,
Svelte 7, Remix 3, and Web 3. The Web run additionally passed its 10 existing
Switch tests. Assertions cover default values, controlled/bound ownership,
read-only focus and submission, disabled exclusion, helper IDs, callback-time
form values, reset cancellation, and cleanup where applicable.

The full React (19), Solid (55), Vue (59), and Svelte (58) suites pass. Angular's
compiled package suite passes 16 tests. Every adapter typecheck and build passed,
and the separate export checker verified 885 entry points and declaration files.

Workspace `pnpm build` and `pnpm typecheck` were attempted. Both reached the
playground and stopped on five in-progress Remix demo type errors in
`remix-autocomplete.tsx` and `remix-dialogs.tsx`. Workspace `pnpm test` reached
300/301 passing Remix tests but failed the existing NavLink disposal assertion;
pnpm terminated concurrent Solid/Vue/Svelte runs, which then passed independently
as recorded above. The first baseline Remix run had six unrelated failures;
concurrent migration work reduced that count to one. These are observations of a
changing shared checkout, not findings introduced by this Switch change.

No browser/E2E run or video was requested or performed by this session. Native
keyboard behavior, visual layout, real browser focus, and assistive technology
behavior remain unverified here. The live preview is source-reviewed and will
require the separate playground migration to finish for a green workspace build.

Only Switch source, tests, documentation, and the Switch blocks in the shared
playground/parity files are staged by this session. The application-component
session owns the three Angular build-registration changes and their surrounding
compiler/test infrastructure; the Remix session owns its runtime API migration.
