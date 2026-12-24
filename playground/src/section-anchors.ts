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

/** Link to a section as `#<componentSlug>/<sectionId>`; `parseRoute` reads it back. */
export function buildSectionHref(componentSlug: string, sectionId: string): string {
  return `#${componentSlug}/${encodeURIComponent(sectionId)}`
}
