export class SidebarState {
  readonly collapsedCategories: Set<string>
  query: string
  scrollTop: number

  constructor(initial?: { collapsed?: Iterable<string>; query?: string; scrollTop?: number }) {
    this.collapsedCategories = new Set(initial?.collapsed)
    this.query = initial?.query ?? ''
    this.scrollTop = initial?.scrollTop ?? 0
  }

  isCollapsed(category: string, filterQuery = this.query): boolean {
    if (filterQuery.trim().length > 0) return false
    return this.collapsedCategories.has(category)
  }

  toggleCategory(category: string): boolean {
    if (this.collapsedCategories.delete(category)) {
      return false
    }
    this.collapsedCategories.add(category)
    return true
  }
}
