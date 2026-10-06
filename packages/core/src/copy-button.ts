export type CopyState = 'idle' | 'pending' | 'copied' | 'error'

export interface CopyControllerOptions {
  text: () => string
  disabled: () => boolean
  resetDelay?: () => number
  onStateChange: (state: CopyState) => void
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}

/** Keeps clipboard feedback scoped to the current text and component lifetime. */
export class CopyController {
  private _state: CopyState = 'idle'
  private _text: string
  private _disabled: boolean
  private _attempt: { text: string } | undefined
  private _timer: ReturnType<typeof setTimeout> | undefined
  private _disposed = false

  constructor(private readonly options: CopyControllerOptions) {
    this._text = options.text()
    this._disabled = options.disabled()
  }

  get state(): CopyState { return this._state }

  /** Call when the value or disabled state changes, including while copying. */
  sync(notify = true): CopyState {
    const text = this.options.text()
    const disabled = this.options.disabled()
    if (text !== this._text || disabled !== this._disabled) {
      this._text = text
      this._disabled = disabled
      this._attempt = undefined
      this._clearTimer()
      this._setState('idle', notify)
    }
    return this._state
  }

  /** Invoke directly from a press event to retain clipboard user activation. */
  copy(): void {
    this.sync()
    if (this._disposed || this._disabled || !this._text || this._attempt) return
    this._clearTimer()
    const attempt = { text: this._text }
    this._attempt = attempt
    this._setState('pending')
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable')
      }
      const result = navigator.clipboard.writeText(attempt.text)
      void result.then(
        () => this._finish(attempt),
        (error: unknown) => this._finish(attempt, { error }),
      )
    } catch (error) {
      this._finish(attempt, { error })
    }
  }

  dispose(): void {
    this._disposed = true
    this._attempt = undefined
    this._clearTimer()
  }

  private _finish(attempt: { text: string }, failure?: { error: unknown }): void {
    this.sync()
    if (this._disposed || this._attempt !== attempt) return
    this._attempt = undefined
    this._setState(failure ? 'error' : 'copied')
    const value = this.options.resetDelay?.() ?? 2000
    const delay = Number.isFinite(value) && value >= 0 ? value : 2000
    this._timer = setTimeout(() => {
      this._timer = undefined
      this._setState('idle')
    }, delay)
    if (failure) this.options.onCopyError?.(failure.error, attempt.text)
    else this.options.onCopy?.(attempt.text)
  }

  private _setState(state: CopyState, notify = true): void {
    if (this._state === state) return
    this._state = state
    if (notify && !this._disposed) this.options.onStateChange(state)
  }

  private _clearTimer(): void {
    clearTimeout(this._timer)
    this._timer = undefined
  }
}
