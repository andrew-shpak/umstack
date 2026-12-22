<script lang="ts">
  import '@umstack/core/css/snippet'
  import type { SnippetVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
  import { onDestroy, type Snippet as SvelteSnippet } from 'svelte'

  interface Props {
    variant?: SnippetVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    symbol?: string
    hideCopyButton?: boolean
    hideSymbol?: boolean
    children?: SvelteSnippet
  }

  let {
    variant,
    color,
    size,
    radius,
    symbol = '$',
    hideCopyButton,
    hideSymbol,
    children,
  }: Props = $props()

  let contentEl: HTMLSpanElement | undefined
  let copied = $state(false)

  let resetTimer: ReturnType<typeof setTimeout> | undefined
  onDestroy(() => clearTimeout(resetTimer))

  async function handleCopy() {
    const text = contentEl?.textContent ?? ''
    if (!navigator.clipboard?.writeText) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard access can be denied by the browser. Keep the copy control usable.
      return
    }
    clearTimeout(resetTimer)
    copied = true
    resetTimer = setTimeout(() => { copied = false }, 2000)
  }
</script>

<div
  class="snippet"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
>
  {#if !hideSymbol && symbol !== ''}
    <span class="snippet-symbol" aria-hidden="true">{symbol}</span>
  {/if}
  <pre class="snippet-pre"><span bind:this={contentEl} class="snippet-content">{#if children}{@render children()}{/if}</span></pre>
  {#if !hideCopyButton}
    <button
      type="button"
      class="snippet-copy"
      aria-label="Copy to clipboard"
      data-copied={copied ? 'true' : undefined}
      onclick={handleCopy}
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
  {/if}
</div>
