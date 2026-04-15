<script lang="ts">
  import '@umstack/core/css/button'
  import { cls } from '@umstack/core'
  import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: ButtonVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    disabled?: boolean
    loading?: boolean
    fullWidth?: boolean
    iconOnly?: boolean
    disableAnimation?: boolean
    spinnerPlacement?: 'start' | 'end'
    href?: string
    type?: 'button' | 'submit' | 'reset'
    name?: string
    value?: string
    form?: string
    title?: string
    children?: Snippet
    onclick?: (e: MouseEvent) => void
  }

  let {
    variant = 'solid',
    color = 'default',
    size = 'md',
    radius,
    disabled = false,
    loading = false,
    fullWidth = false,
    iconOnly = false,
    disableAnimation = false,
    spinnerPlacement = 'start',
    href,
    type = 'button',
    name,
    value,
    form,
    title,
    children,
    onclick,
  }: Props = $props()

  let isDisabled = $derived(disabled || loading)
</script>

{#if href && !isDisabled}
  <a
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
  >
    {#if loading && spinnerPlacement === 'start'}
      <span class="btn-spinner" aria-hidden="true"></span>
    {/if}
    {#if children}{@render children()}{/if}
    {#if loading && spinnerPlacement === 'end'}
      <span class="btn-spinner" aria-hidden="true"></span>
    {/if}
  </a>
{:else}
  <button
    class={cls('btn')}
    data-variant={variant}
    data-color={color}
    data-size={size}
    data-radius={radius}
    data-full-width={fullWidth || undefined}
    data-icon-only={iconOnly || undefined}
    data-disable-animation={disableAnimation || undefined}
    disabled={isDisabled || undefined}
    {type}
    {name}
    {value}
    {form}
    {title}
    {onclick}
  >
    {#if loading && spinnerPlacement === 'start'}
      <span class="btn-spinner" aria-hidden="true"></span>
    {/if}
    {#if children}{@render children()}{/if}
    {#if loading && spinnerPlacement === 'end'}
      <span class="btn-spinner" aria-hidden="true"></span>
    {/if}
  </button>
{/if}
