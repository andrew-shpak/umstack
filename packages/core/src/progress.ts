/** Normalize a public range to the native <progress> range (0–100). */
export function progressPercent(value = 0, min = 0, max = 100): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return 0
  if (Number.isNaN(value)) return 0
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
}
