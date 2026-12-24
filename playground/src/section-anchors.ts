/** Normalize a section heading into a stable URL-safe fragment identifier. */
export function slugifyHeading(text: string): string {
  const normalized = text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^a-z0-9\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return normalized || 'section'
}

/** Generate unique IDs within a single component page render. */
export function createSectionSlugger(): (text: string, prefix?: string) => string {
  const seen = new Map<string, number>()
  return (text: string, prefix = '') => {
    const base = prefix ? `${prefix}-${slugifyHeading(text)}` : slugifyHeading(text)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    return count === 0 ? base : `${base}-${count + 1}`
  }
}

/**
 * Build a deep link that preserves `#<componentSlug>` for main.ts hash routing
 * while encoding the section target in `?section=<componentSlug>/<sectionId>`.
 */
export function buildSectionHref(
  componentSlug: string,
  sectionId: string,
  currentSearch = '',
): string {
  const params = new URLSearchParams(currentSearch)
  params.set('section', `${componentSlug}/${sectionId}`)
  const query = params.toString()
  return `${query ? `?${query}` : ''}#${componentSlug}`
}

/**
 * Parse `?section=<slug>/<id>` for the currently active component page.
 * Flags `stale: true` when the query parameter belongs to a different component.
 */
export function parseSectionTarget(
  search: string,
  componentSlug: string,
): { sectionId: string | null; stale: boolean } {
  const raw = new URLSearchParams(search).get('section')
  if (!raw) return { sectionId: null, stale: false }

  const slash = raw.indexOf('/')
  if (slash === -1) return { sectionId: null, stale: true }

  const targetSlug = raw.slice(0, slash)
  const sectionId = raw.slice(slash + 1)
  if (!sectionId || targetSlug !== componentSlug) {
    return { sectionId: null, stale: true }
  }
  return { sectionId, stale: false }
}

/** Remove the `section` query parameter while keeping unrelated search parameters intact. */
export function stripSectionParam(search: string): string {
  const params = new URLSearchParams(search)
  if (!params.has('section')) return search
  params.delete('section')
  const query = params.toString()
  return query ? `?${query}` : ''
}
