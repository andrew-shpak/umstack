# Share media query subscriptions across adapters

Expose a general media query and a reduced-motion helper so applications can
adjust JavaScript behavior when a system preference or viewport changes.
Core owns browser matching and disposal. Each framework binds that same
subscription to its native lifecycle and state API. Remix uses a handle
and Angular uses the active injection context.

Reduced motion defaults to enabled during SSR and hydration until the
browser reports its preference. General queries default to false and accept
an explicit fallback. This keeps initial rendering predictable for consumers
without browser APIs and avoids starting optional motion early.

The hook contract exercises live value changes and listener cleanup in
mounted adapter tests. Core tests cover missing browser support and
independent subscribers. React covers hydration and resubscribes when the
query changes. Remix covers the server fallback. These checks use simulated
media query changes.
