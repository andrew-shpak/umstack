# Shared application adapters and dependency integration

Date: 2026-11-13

## Decision and scope

Complete EmptyState, Stat, CopyButton, SearchInput, Stepper/StepperItem, and NavLink in React, Vue, Svelte, Solid, and Angular. The user explicitly chose these application families over the older date/collection adapter backlog. Add public subpaths and types, native markup, lazy playground mounts, and API documentation.

Share search debounce, composition, native reset, controlled ownership, and disposal through SearchInputController. Extract the Stepper DOM binding into core and reuse both helpers in Remix. Reuse CopyController for clipboard races and feedback. Frameworks own rendering and their lifecycle; core has no framework dependency.

Angular signal inputs require Angular compilation. Partially compile the new components with ngc before Vite and preserve their Angular declaration metadata. Keep the older components' existing build path. At the Switch session's explicit request, include its three compiler registrations (tsconfig include, loader match, declaration-copy list). Switch implementation/tests/docs were committed separately as d569f06 and are excluded from this commit.

## Dependencies

The initial dependency audit identified the breaking Remix 1.2 lifecycle API and changed jsdom popover behavior. Concurrent dependency commits ac6a210 and 347ba18 subsequently delivered the version upgrades and the runtime/test migration. Integrate those commits, preserve their supported dependency versions, and add only the Angular compiler/runtime and test dependencies needed here. Temporary legacy pins used to diagnose failures are not retained.

## Verification and limits

The integrated isolated snapshot passes pnpm build, pnpm typecheck, and pnpm test. The build verifies 885 package entry points/declarations. 1457 tests pass, including 40 new shared-contract cases across the five adapters and 20 existing Remix SearchInput/Stepper regressions. Angular tests consume emitted package exports; React runs in StrictMode. The contract covers native form names/data/reset/cancellation, IME/debounce, controlled rejection, current callbacks, disposal, clipboard races, disabled links, and step navigation. Switch compiler integration was also checked against its separately committed source.

Updated the six catalog descriptions and their Ukrainian translations; full-catalog checks also exposed and repaired missing translations for previously committed navigation descriptions. New framework demos load lazily and dispose their roots on route/adapter changes.

No browser/E2E automation or video capture was requested or run. These checks do not establish browser layout, deployed clipboard permissions, or full framework parity. Older date/collection gaps and older Angular metadata remain separate work.

The checkout was actively shared. Validation used an isolated snapshot; the commit is assembled from task-owned paths and merged with intervening commits. Unrelated staged, modified, and untracked work remains intact.
