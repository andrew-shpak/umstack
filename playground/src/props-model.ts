import type { PropEntry } from './registry'

/** Show the prop search input only on long tables where filtering saves scanning time. */
export const PROPS_FILTER_THRESHOLD = 10

export function shouldShowPropsFilter(props: readonly PropEntry[]): boolean {
  return props.length >= PROPS_FILTER_THRESHOLD
}

/** Identify props whose API contract explicitly marks them required. */
export function isPropRequired(prop: PropEntry): boolean {
  return /^Required\b/i.test(prop.description.trim())
}

/**
 * Split long union/alternative type strings into wrappable segments while keeping
 * delimiters attached so narrow viewports never overflow horizontally.
 */
export function splitWrappableType(type: string): string[] {
  return type.split(/(?<=\s[|/]\s|,\s)/).filter(Boolean)
}

export function filterProps(
  props: readonly PropEntry[],
  query: string,
  translate: (text: string) => string = text => text,
): PropEntry[] {
  const needle = query.trim().toLocaleLowerCase()
  if (!needle) return [...props]
  return props.filter(prop => {
    const translated = translate(prop.description)
    return [prop.name, prop.type, prop.default ?? '', prop.description, translated]
      .join(' ')
      .toLocaleLowerCase()
      .includes(needle)
  })
}
