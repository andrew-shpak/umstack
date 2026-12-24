export interface ClipboardEnvironment {
  readonly clipboard?: {
    readonly writeText?: (text: string) => Promise<void>
  }
  readonly execCopy?: (text: string) => boolean
}

function defaultExecCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body || typeof document.execCommand !== 'function') {
    return false
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.insetBlockStart = '-9999px'
  textarea.style.opacity = '0'
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  document.body.appendChild(textarea)
  textarea.select()
  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch {
    copied = false
  } finally {
    textarea.remove()
    previousFocus?.focus({ preventScroll: true })
  }
  return copied
}

/**
 * Copy text to the clipboard. Returns true on confirmed copy and false on rejection
 * or missing clipboard support so callers can announce accurate success/error feedback.
 */
export async function copyTextToClipboard(
  text: string,
  env?: ClipboardEnvironment,
): Promise<boolean> {
  const clipboard = env ? env.clipboard : (typeof navigator === 'undefined' ? undefined : navigator.clipboard)
  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(text)
      return true
    } catch {
      return false
    }
  }
  const fallback = env?.execCopy ?? defaultExecCopy
  return fallback(text)
}
