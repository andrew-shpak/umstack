# Application components

EmptyState, Stat, CopyButton, SearchInput, and NavLink are exported under their kebab-case subpaths by **all seven adapters**: Web, Remix, React, Vue, Svelte, Solid, and Angular. Stepper and StepperItem share the `stepper` subpath. Each is also in its adapter's root export.

The playground pages for these six families include a **Framework adapter** selector that mounts real React, Vue, Svelte, Solid, or Angular components on demand. Switching the selector or leaving the page disposes the framework root, subscriptions, and timers.

| Component | Contract |
| --- | --- |
| EmptyState | Named section with `title`, optional `description`, `size="compact"`, framed/unframed variant, heading level, decorative icon and action content. |
| Stat | Labeled metric with `label`, `value`, optional description/trend/direction, semantic tone and card/metric/panel variant. Trend direction includes accessible text. |
| CopyButton | Native non-submit button with `text`, localized state labels, optional icon-only appearance, and `resetDelay` (2000 ms). Pending writes block duplicates; changing text, disabling, or unmounting invalidates old completions. Clipboard errors are reported through the failure callback. |
| SearchInput | Native search input with name/form association, label/helper/error text, default or controlled value, immediate value changes, and debounced search (300 ms). Enter flushes once; composition defers search until completion. Clear retains input focus; native reset respects cancellation and does not search. Disabling, external value replacement, and disposal cancel pending work. |
| Stepper | Named navigation containing StepperItem children with stable string values. Supports controlled/default active step, horizontal/vertical orientation, disabled/error/completed state, and Arrow/Home/End navigation that skips disabled steps. It never submits a surrounding form. |
| NavLink | Native anchor with explicit active/current-page state and optional icon/start/end content. Disabled links omit `href`, leave the tab order, and block activation. |

## Framework APIs

React uses `className` and React nodes. Solid uses `class` and Solid JSX. Both expose `onCopy`, `onCopyError`, `onValueChange`, `onSearch`, `onClear`, and `onActiveStepChange` as applicable. Svelte uses `class`, callback props, and snippets for `icon`, `action`, `startContent`, `endContent`, and children. Vue uses `class`, callback props, and named content slots. Vue/Svelte title, label, description, and value props are text (Stat accepts a numeric value); React/Solid support node content.

Angular uses standalone `UmEmptyState`, `UmStat`, `UmCopyButton`, `UmSearchInput`, `UmStepper`, `UmStepperItem`, and `UmNavLink` classes with matching `um-*` selectors. Named rich content inputs accept `TemplateRef`; default content is projected. Outputs are `copied(text)`, `copyError({error, text})`, `valueChange(value)`, `search(value)`, `cleared()`, `activeStepChange(value)`, and NavLink's `activated(event)`. A controlled SearchInput or Stepper owner accepts changes by updating `value` or `activeStep`; omitting those inputs enables internal state.

```tsx
import { SearchInput } from '@umstack/react/search-input'
import { Stepper, StepperItem } from '@umstack/react/stepper'

<SearchInput label="Search courses" name="query" onSearch={searchCourses} />
<Stepper defaultActiveStep="details" onActiveStepChange={showStep}>
  <StepperItem value="details" title="Details" />
  <StepperItem value="review" title="Review" />
</Stepper>
```

Search scheduling and native input synchronization live in core's `SearchInputController`; Stepper uses `bindStepper`. Remix uses these same helpers. Clipboard state uses the existing `CopyController`. Frameworks own rendering and lifecycle; core has no framework runtime dependency.

## Verification limits

Shared runtime contract tests mount all five new adapters, including Angular's emitted partial-compiled package, and exercise state ownership, serialization/reset, IME, debounce cancellation, clipboard races, disabled links, and step navigation. Angular's new components additionally pass strict template compilation and retain public signal metadata. Older Angular components still use the existing build path; this change does not claim to repair their metadata.

Build/typecheck/jsdom coverage does not establish browser layout, clipboard permissions in a deployed origin, or assistive technology behavior. No browser automation or video capture is part of this change.
