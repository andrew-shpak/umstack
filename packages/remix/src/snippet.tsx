import { ref, on } from '@remix-run/component'
import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SnippetVariant, SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/snippet'

export interface SnippetSetup {
  variant?: SnippetVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  symbol?: string
  hideCopyButton?: boolean
  hideSymbol?: boolean
}

export interface SnippetProps {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function Snippet(handle: Handle<SnippetProps & { setup?: SnippetSetup }>) {
  const setup = handle.props.setup ?? {}

  let {
    variant,
    color,
    size,
    radius,
    symbol = '$',
    hideCopyButton,
    hideSymbol,
  } = setup

  let copyBtn: HTMLButtonElement | undefined
  let resetTimer: ReturnType<typeof setTimeout> | undefined

  const bindCopyButton = ref((node: HTMLButtonElement, signal: AbortSignal) => {
    copyBtn = node
    signal.addEventListener('abort', () => {
      clearTimeout(resetTimer)
      resetTimer = undefined
      copyBtn = undefined
    }, { once: true })
  })

  async function copy() {
    const button = copyBtn
    const content = button?.closest('.snippet')?.querySelector('.snippet-content')
    if (!button || !content || !navigator.clipboard?.writeText) return
    try {
      await navigator.clipboard.writeText(content.textContent ?? '')
      if (copyBtn !== button) return
      clearTimeout(resetTimer)
      button.setAttribute('data-copied', 'true')
      resetTimer = setTimeout(() => {
        button.removeAttribute('data-copied')
        resetTimer = undefined
      }, 2000)
    } catch {
      // Clipboard access can be denied by the browser. Keep the copy control usable.
    }
  }

  return () => {
    const { class: className, children, mix } = handle.props
    return (
    <div
      class={cls('snippet', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      mix={mix}
    >
      {!hideSymbol && symbol !== '' && <span class="snippet-symbol" aria-hidden="true">{symbol}</span>}
      <pre class="snippet-pre">
        <span class="snippet-content">{children}</span>
      </pre>
      {!hideCopyButton && (
        <button
          type="button"
          class="snippet-copy"
          aria-label="Copy to clipboard"
          mix={[
            bindCopyButton,
            on('click', copy),
          ]}
        >
          <span class="snippet-copy-icon" aria-hidden="true">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </span>
          <span class="snippet-check-icon" aria-hidden="true">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </button>
      )}
    </div>
  )
  }
}
