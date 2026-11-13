# Modern CSS adoption

Reviewed on 2026-11-13. Shared component styles use browser features where they
improve existing behavior. No additional framework API, dependency, or polyfill
is required for these changes.

## Native accordion motion

All seven adapters render native `details`/`summary` elements for Accordion.
The shared stylesheet animates the browser-owned `::details-content` box from
zero to its intrinsic block size. A discrete `content-visibility` transition
keeps the disclosure box available during closing. Animating only the inner
content cannot achieve this because the browser hides the surrounding box.
See [Chrome's details styling guide](https://developer.chrome.com/blog/styling-details).

The enhancement requires support for `::details-content`,
`interpolate-size: allow-keywords`, and `transition-behavior: allow-discrete`.
Unsupported browsers keep ordinary native expansion and collapse. Intrinsic-size
interpolation is scoped to the disclosure box rather than the whole page;
[MDN still marks it as limited availability](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size).

Reduced motion and the existing group/item animation opt-outs disable the
transition. No JavaScript height measurement, delayed close, or new state owner
is introduced. The Accordion playground includes long content with a form field
and a separate motion-disabled example.

## Stable overlay scrolling

`scrollbar-gutter: stable` reserves space for classic scrollbars in the existing
Autocomplete and Dropdown popups, Drawer body, Modal inside-scrolling body,
mobile full-screen Modal body, and mobile scrollable Modal/AlertDialog surfaces.
This prevents content from changing width when overflow appears.

The mobile Modal surface resets its gutter when inside scrolling is active,
so only its scrolling body reserves space. There is no page-wide gutter or
reservation on the desktop non-scrolling Modal surface. Overlay scrollbars do
not consume additional space; unsupported browsers retain their normal scrollbar
behavior. See [MDN's scrollbar-gutter reference](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-gutter).

## Self-contained text wrapping

Alert, Toast, and EmptyState balance short titles and use `text-wrap: pretty`
for descriptions. Keeping these declarations in component CSS makes them work
when an application omits the optional preflight reset. Existing emergency word
wrapping remains intact, and browsers without the new wrapping algorithms use
ordinary line breaking. See [WebKit's explanation of wrapping algorithms](https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/).

## Verification boundary

Source-contract tests cover accordion feature guards, native visibility, and
motion opt-outs. Package builds and unit tests do not establish actual animation
timing, scrollbar geometry, text layout, or assistive-technology behavior.
Browser/E2E verification and video capture require an explicit request under
the repository's verification rules.
