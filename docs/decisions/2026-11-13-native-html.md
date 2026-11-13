# Prefer native HTML behavior in every component adapter

Date: 2026-11-13

Decision: make native HTML the default behavioral foundation whenever it can satisfy the component contract. Keep framework adapters and custom-element hosts thin, and use ARIA composites only for behavior HTML does not supply.

The review covers all current public families in the seven adapter source directories. See [the inventory and exceptions](../components/native-html.md). Single-choice Select now uses visible native selects; progress indicators expose native progress; dropdown actions and menu separators use buttons and horizontal rules. Custom MenuItem containers remain because their established contract includes interactive descendants. Native control rules also apply to future components.

Select value ownership/reset rules are shared in core so adapters cannot drift on callback-time submission or disabled-option handling. Native picker rendering replaces the old popup DOM, which intentionally changes private styling targets and lets each platform supply its picker UI. Existing theme wrappers remain. Progress keeps themed visual layers while native HTML supplies its accessible state; nonzero public minimums are normalized to percentages.

No dependency additions are needed. Validation covers shared logic, mounted adapter regressions and package type/build checks; jsdom does not verify real picker interaction or visual appearance. No browser run was requested for this review.
