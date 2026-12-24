export type ShellRoute =
  | { kind: 'home' }
  | { kind: 'getting-started' }
  | { kind: 'component'; slug: string }
  | { kind: 'not-found'; slug: string }

export interface RouteTitleLabels {
  appTitle: string
  gettingStarted: string
  notFound: string
  componentName?: string
}

function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export function parseRoute(hash: string, hasComponent: (slug: string) => boolean): ShellRoute {
  const withoutHash = hash.startsWith('#') ? hash.slice(1) : hash
  const trimmed = decodeSlug(withoutHash).trim().replace(/^\/+|\/+$/g, '')

  if (!trimmed) return { kind: 'home' }
  if (trimmed === 'getting-started' || trimmed.toLowerCase() === 'getting-started') {
    return { kind: 'getting-started' }
  }
  if (hasComponent(trimmed)) return { kind: 'component', slug: trimmed }

  const lower = trimmed.toLowerCase()
  if (lower !== trimmed && hasComponent(lower)) {
    return { kind: 'component', slug: lower }
  }

  return { kind: 'not-found', slug: trimmed }
}

export function formatDocumentTitle(route: ShellRoute, labels: RouteTitleLabels): string {
  switch (route.kind) {
    case 'home':
      return labels.appTitle
    case 'getting-started':
      return `${labels.gettingStarted} — ${labels.appTitle}`
    case 'component':
      return `${labels.componentName ?? route.slug} — ${labels.appTitle}`
    case 'not-found':
      return `${labels.notFound} — ${labels.appTitle}`
  }
}
