import type { ComponentEntry } from './registry'

/** Order components in the exact category-grouped order shown in the sidebar. */
export function orderComponents(
  entries: readonly ComponentEntry[],
  orderedCategories: readonly string[],
): ComponentEntry[] {
  const grouped = new Map<string, ComponentEntry[]>()
  for (const entry of entries) {
    const list = grouped.get(entry.category)
    if (list) list.push(entry)
    else grouped.set(entry.category, [entry])
  }

  const ordered: ComponentEntry[] = []
  const visited = new Set<string>()
  for (const category of orderedCategories) {
    const list = grouped.get(category)
    if (!list) continue
    visited.add(category)
    ordered.push(...list)
  }
  for (const [category, list] of grouped) {
    if (!visited.has(category)) ordered.push(...list)
  }
  return ordered
}

export function getAdjacentComponents(
  entries: readonly ComponentEntry[],
  orderedCategories: readonly string[],
  slug: string,
): { previous: ComponentEntry | null; next: ComponentEntry | null } {
  const ordered = orderComponents(entries, orderedCategories)
  const index = ordered.findIndex(entry => entry.slug === slug)
  if (index === -1) return { previous: null, next: null }
  return {
    previous: index > 0 ? (ordered[index - 1] ?? null) : null,
    next: index < ordered.length - 1 ? (ordered[index + 1] ?? null) : null,
  }
}
