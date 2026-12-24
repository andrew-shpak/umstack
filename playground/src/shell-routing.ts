export type ShellRoute =
  | { kind: 'home' }
  | { kind: 'getting-started' }
  | { kind: 'component'; slug: string; section?: string }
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

  // `#button/section-props` opens a section of the button page.
  const [name = '', ...rest] = trimmed.split('/')
  const slug = [name, name.toLowerCase()].find(hasComponent)
  if (slug) {
    const section = rest.join('/')
    return section ? { kind: 'component', slug, section } : { kind: 'component', slug }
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
