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

export function Snippet(handle: Handle, setup: SnippetSetup = {}) {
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

  return ({ class: className, children, mix }: SnippetProps) => (
    <div
      class={cls('snippet', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      mix={mix}
    >
      {!hideSymbol && symbol !== '' && <span class="snippet-symbol">{symbol}</span>}
      <pre class="snippet-pre">
        <span class="snippet-content">{children}</span>
      </pre>
      {!hideCopyButton && (
        <button
          type="button"
          class="snippet-copy"
          aria-label="Copy to clipboard"
          mix={[
            ref((node: HTMLButtonElement) => {
              copyBtn = node
            }),
            on('click', async () => {
              const el = copyBtn?.closest('.snippet')?.querySelector('.snippet-content')
              if (el) {
                await navigator.clipboard.writeText(el.textContent ?? '')
                copyBtn?.setAttribute('data-copied', 'true')
                setTimeout(() => copyBtn?.removeAttribute('data-copied'), 2000)
              }
            }),
          ]}
        >
          <span class="snippet-copy-icon">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </span>
          <span class="snippet-check-icon">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </button>
      )}
    </div>
  )
}
