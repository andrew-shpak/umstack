/** Parse string-array attributes without changing order or duplicate values. */
export function parseStringArray(raw: string | null): string[] {
  if (raw === null) return []
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : []
  } catch { return [] }
}

/** Missing attributes leave ownership/default selection to the caller. */
export function readStringArrayAttribute(element: Element, name: string): string[] | undefined {
  const raw = element.getAttribute(name)
  return raw === null ? undefined : parseStringArray(raw)
}
