import '@umstack/core/css/snippet'
import { cls } from '@umstack/core'
import type { SnippetVariant, SemanticColor, Size, Radius } from '@umstack/core'
import { omit, createSignal, onCleanup, type ParentProps } from 'solid-js'

export interface SnippetProps extends ParentProps {
  variant?: SnippetVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  symbol?: string
  hideCopyButton?: boolean
  hideSymbol?: boolean
  class?: string
}

export function Snippet(props: SnippetProps) {
  const others = omit(props,
    'variant', 'color', 'size', 'radius', 'symbol',
    'hideCopyButton', 'hideSymbol', 'class', 'children'
  )

  const [copied, setCopied] = createSignal(false)
  let contentRef: HTMLSpanElement | undefined

  let resetTimer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(resetTimer))

  async function handleCopy() {
    const text = contentRef?.textContent ?? ''
    if (!navigator.clipboard?.writeText) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard access can be denied by the browser. Keep the copy control usable.
      return
    }
    clearTimeout(resetTimer)
    setCopied(true)
    resetTimer = setTimeout(() => setCopied(false), 2000)
  }

  const symbol = () => props.symbol ?? '$'

  return (
    <div
      class={cls('snippet', props.class)}
      data-variant={props.variant}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      {...others}
    >
      {!props.hideSymbol && symbol() !== '' && (
        <span class="snippet-symbol" aria-hidden="true">{symbol()}</span>
      )}
      <pre class="snippet-pre">
        <span ref={contentRef} class="snippet-content">{props.children}</span>
      </pre>
      {!props.hideCopyButton && (
        <button
          type="button"
          class="snippet-copy"
          aria-label="Copy to clipboard"
          data-copied={copied() ? 'true' : undefined}
          onClick={handleCopy}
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
