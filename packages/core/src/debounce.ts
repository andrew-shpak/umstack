/** Delay a changing value until it stays unchanged for the current delay. */
export class Debouncer<T> {
  private _timer: ReturnType<typeof setTimeout> | undefined
  private _pending: { value: T } | undefined

  constructor(
    private readonly delay: () => number,
    private readonly commit: (value: T) => void,
  ) {}

  push(value: T): void {
    clearTimeout(this._timer)
    this._pending = { value }
    const delay = this.delay()
    this._timer = setTimeout(() => this.flush(), Number.isFinite(delay) && delay > 0 ? delay : 0)
  }

  /** Commit a pending value immediately, for example when the user presses Enter. */
  flush(): void {
    const pending = this._pending
    this.cancel()
    if (pending) this.commit(pending.value)
  }

  /** Drop pending work. Call on unmount. */
  cancel(): void {
    clearTimeout(this._timer)
    this._timer = undefined
    this._pending = undefined
  }
}
