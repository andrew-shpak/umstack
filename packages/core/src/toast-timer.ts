/** Countdown that preserves remaining time across independent pause reasons. */
export class ToastTimer {
  private timer: ReturnType<typeof setTimeout> | undefined
  private deadline = 0
  private remaining = 0
  private active = false
  private reasons = new Set<string>()
  constructor(private expire: () => void) {}
  get paused() { return this.reasons.size > 0 }
  get remainingTime() { return this.timer === undefined ? this.remaining : Math.max(0, this.deadline - Date.now()) }

  start(duration: number) {
    this.stop()
    this.remaining = Number.isFinite(duration) && duration > 0 ? duration : 0
    this.active = this.remaining > 0
    this.schedule()
  }
  stop() { clearTimeout(this.timer); this.timer = undefined; this.remaining = 0; this.active = false }
  pause(reason: string) {
    this.remaining = this.remainingTime
    clearTimeout(this.timer)
    this.timer = undefined
    this.reasons.add(reason)
  }
  resume(reason: string) {
    this.reasons.delete(reason)
    if (this.timer === undefined) this.schedule()
  }
  private schedule() {
    if (this.paused || !this.active) return
    this.deadline = Date.now() + this.remaining
    this.timer = setTimeout(() => { this.timer = undefined; this.remaining = 0; this.active = false; this.expire() }, this.remaining)
  }
}
