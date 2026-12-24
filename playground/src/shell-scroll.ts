export interface ScrollStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface ScrollEntryResult {
  key: string
  restoredTop: number
  isRestored: boolean
}

export interface ScrollMemoryOptions {
  storage?: ScrollStorage | null
  storageKey?: string
  maxEntries?: number
  createKey?: () => string
}

const DEFAULT_STORAGE_KEY = 'umstack.playground.scroll'
const DEFAULT_MAX_ENTRIES = 100

export class ScrollMemory {
  private readonly positions = new Map<string, number>()
  private readonly storage: ScrollStorage | null
  private readonly storageKey: string
  private readonly maxEntries: number
  private readonly createKey: () => string
  private sequence = 0

  constructor(options: ScrollMemoryOptions = {}) {
    this.storage = options.storage ?? null
    this.storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY
    this.maxEntries = options.maxEntries ?? DEFAULT_MAX_ENTRIES
    const sessionPrefix = Date.now().toString(36)
    this.createKey = options.createKey ?? (() => `${sessionPrefix}-${++this.sequence}`)
    this.hydrate()
  }

  private hydrate() {
    if (!this.storage) return
    try {
      const raw = this.storage.getItem(this.storageKey)
      if (!raw) return
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) return
      for (const item of parsed) {
        if (
          Array.isArray(item) &&
          typeof item[0] === 'string' &&
          typeof item[1] === 'number' &&
          Number.isFinite(item[1]) &&
          item[1] >= 0
        ) {
          this.positions.set(item[0], Math.round(item[1]))
        }
      }
    } catch {
      // Ignore storage or JSON errors; in-memory restoration still works.
    }
  }

  /** Writes positions to storage. Call on route changes and page exit, never per scroll event. */
  persist(): void {
    if (!this.storage) return
    try {
      this.storage.setItem(this.storageKey, JSON.stringify([...this.positions.entries()]))
    } catch {
      // Ignore restricted or full storage.
    }
  }

  enter(existingKey: string | null | undefined): ScrollEntryResult {
    if (existingKey) {
      const saved = this.positions.get(existingKey)
      if (saved !== undefined) {
        return { key: existingKey, restoredTop: saved, isRestored: true }
      }
    }

    const key = existingKey || this.createKey()
    this.record(key, 0)
    this.persist()
    return { key, restoredTop: 0, isRestored: false }
  }

  record(key: string, scrollTop: number): void {
    const normalized = Number.isFinite(scrollTop) ? Math.max(0, Math.round(scrollTop)) : 0
    this.positions.delete(key)
    this.positions.set(key, normalized)

    while (this.positions.size > this.maxEntries) {
      const oldestKey = this.positions.keys().next().value
      if (oldestKey === undefined) break
      this.positions.delete(oldestKey)
    }
  }

  get(key: string): number | undefined {
    return this.positions.get(key)
  }
}
