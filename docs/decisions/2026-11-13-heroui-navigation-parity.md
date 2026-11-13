# Improve Accordion, Tabs, and Pagination using HeroUI behavior

Date: 2026-11-13

## Decision and references

Three parallel agents compared the local HeroUI implementations, tests, and
stories for Accordion, Tabs, and Pagination at `4308b031c` (2026-06-19). The
coordinator also checked current official component documentation. Current
HeroUI uses a newer compound API, so use the behavior as a reference while
preserving Umstack's native HTML and existing public names.

Scope this pass to Web Components and Remix:

- Accordion: keyed controlled/default expansion, disabled keys, an optional
  empty-selection guard, stable item identity, controlled-release preservation,
  and one group notification after native state synchronization.
- Tabs: optional manual keyboard activation, RTL arrows, dynamic focus recovery,
  scoped tab/panel associations, controlled rejection, and preserved inactive
  content. Keep automatic activation as the existing default.
- Pagination: reuse core control descriptors and navigation helpers already used
  by Vue/Svelte/Solid; add colors/radii, configurable jumps, localized labels,
  stable focus, and Remix item/summary rendering.

Keep native details/summary and buttons, nested ownership, cleanup, and edited
content. A disabled expanded Accordion item remains expanded until the owner
changes selection; disabling prevents user activation. Reuse CollectionState
for keyed Accordion selection and existing pagination helpers instead of adding
parallel state implementations. Tab DOM IDs are internal and now scoped per
root, while public keys retain their existing meaning.

Update live Web examples, the API registry, component contracts, and parity
notes. Other adapter implementations and the wider HeroUI backlog remain open.
No dependency changes or generated output belong to this decision.

## Verification and concurrent-work boundary

Final focused runs on the current combined checkout passed 59 Web tests in eight
files and 45 Remix tests in six files, including 42 new regression tests. Core,
Web, and Remix package builds passed; Web and Remix package typechecks passed.

The initial workspace typecheck passed. The initial workspace test run failed
four existing Remix DatePicker/Dropdown/Toast tests before this pass landed.
The final workspace test attempt had six failures among 298 Remix tests: the
four initial failures plus Autocomplete callback serialization and NavLink
disposal during the runtime migration. Workspace build attempts encountered
concurrent core output replacement and
missing core declarations in Angular. The playground typecheck also encounters
separately changing framework examples. These checks do not certify the whole
concurrently edited workspace; focused package results are the proof for this
change. No browser/E2E or video run was requested or performed.

During verification another session upgraded the installed Remix runtime from
0.7.0 to 1.2.0 and migrated component signatures. The final Remix runs above
include that session's migration in the working tree. This commit excludes its
runtime-migration hunks and dependency changes; the migration owner will commit
those separately. Earlier focused suites also passed against 0.7.0 before the
upgrade. Temporary diagnostic files and build logs remain outside Git.

The parent coordinates the commit for all three agents. Preserve unrelated
staged/unstaged work and only stage this feature's hunks in shared documentation
and playground files. No historical decision backfill is claimed.
