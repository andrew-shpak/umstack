<script lang="ts">
  import '@umstack/core/css/button'
  import '@umstack/core/css/ripple'
  import { cls, triggerRipple } from '@umstack/core'
  import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    variant?: ButtonVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    disabled?: boolean
    loading?: boolean
    fullWidth?: boolean
    iconOnly?: boolean
    disableAnimation?: boolean
    disableRipple?: boolean
    spinnerPlacement?: 'start' | 'end'
    href?: string
    type?: 'button' | 'submit' | 'reset'
    name?: string
    value?: string
    form?: string
    title?: string
    children?: Snippet
    spinner?: Snippet
    onclick?: (e: MouseEvent) => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    variant = 'solid',
    color = 'default',
    size = 'md',
    radius,
    disabled = false,
    loading = false,
    fullWidth = false,
    iconOnly = false,
    disableAnimation = false,
    disableRipple = false,
    spinnerPlacement = 'start',
    href,
    type = 'button',
    name,
    value,
    form,
    title,
    children,
    spinner,
    onclick,
  }: Props = $props()

  let isDisabled = $derived(disabled || loading)

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return
    if (disableRipple || disableAnimation || isDisabled) return
    triggerRipple(e.currentTarget as HTMLElement, e)
  }
</script>

{#if href && !isDisabled}
  <a
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
    {href}
    class={cls('btn')}
    data-variant={variant}
    data-color={color}
    data-size={size}
    data-radius={radius}
    data-full-width={fullWidth || undefined}
    data-icon-only={iconOnly || undefined}
    data-disable-animation={disableAnimation || undefined}
    {title}
    onpointerdown={onPointerDown}
  >
    {#if loading && spinnerPlacement === 'start'}
      {#if spinner}{@render spinner()}{:else}<span class="btn-spinner" aria-hidden="true"></span>{/if}
    {/if}
    {#if children}{@render children()}{/if}
    {#if loading && spinnerPlacement === 'end'}
      {#if spinner}{@render spinner()}{:else}<span class="btn-spinner" aria-hidden="true"></span>{/if}
    {/if}
  </a>
{:else}
  <button
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
    class={cls('btn')}
    data-variant={variant}
    data-color={color}
    data-size={size}
    data-radius={radius}
    data-full-width={fullWidth || undefined}
    data-icon-only={iconOnly || undefined}
    data-disable-animation={disableAnimation || undefined}
    disabled={isDisabled || undefined}
    aria-busy={loading || undefined}
    {type}
    {name}
    {value}
    {form}
    {title}
    {onclick}
    onpointerdown={onPointerDown}
  >
    {#if loading && spinnerPlacement === 'start'}
      {#if spinner}{@render spinner()}{:else}<span class="btn-spinner" aria-hidden="true"></span>{/if}
    {/if}
    {#if children}{@render children()}{/if}
    {#if loading && spinnerPlacement === 'end'}
      {#if spinner}{@render spinner()}{:else}<span class="btn-spinner" aria-hidden="true"></span>{/if}
    {/if}
  </button>
{/if}
