<script lang="ts">
  import '@umstack/core/css/link'
  import type { LinkColor, LinkUnderline, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    href?: string
    color?: LinkColor
    size?: Size
    underline?: LinkUnderline
    block?: boolean
    disabled?: boolean
    external?: boolean
    showAnchorIcon?: boolean
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    href,
    color = 'primary',
    size,
    underline,
    block = false,
    disabled = false,
    external = false,
    showAnchorIcon = true,
    disableAnimation = false,
    children,
  }: Props = $props()
</script>

<a
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  href={disabled ? undefined : href}
  class="link"
  data-color={color}
  data-size={size}
  data-underline={underline}
  data-block={block || undefined}
  data-disable-animation={disableAnimation || undefined}
  data-disabled={disabled ? 'true' : undefined}
  target={external ? '_blank' : undefined}
  rel={external ? 'noreferrer' : undefined}
  aria-disabled={disabled || undefined}
  tabindex={disabled ? -1 : undefined}
>
  {#if children}{@render children()}{/if}
  {#if external && showAnchorIcon}
    <span class="link-icon" aria-hidden="true">
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" x2="21" y1="14" y2="3" />
      </svg>
    </span>
  {/if}
</a>
