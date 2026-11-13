<script lang="ts">
  import '@umstack/core/css/switch'
  import type { SemanticColor, Size } from '@umstack/core/types'
  import { onMount, untrack, type Snippet } from 'svelte'

  interface Props {
    color?: SemanticColor
    size?: Size
    disableAnimation?: boolean
    id?: string
    name?: string
    value?: string
    checked?: boolean
    defaultChecked?: boolean
    onValueChange?: (checked: boolean) => void
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    ariaLabel?: string
    ariaLabelledby?: string
    ariaDescribedby?: string
    startContent?: Snippet
    endContent?: Snippet
    thumbIcon?: Snippet
    children?: Snippet
  }

  let {
    color = 'primary',
    size = 'md',
    disableAnimation = false,
    id,
    name,
    value,
    checked = $bindable(undefined),
    defaultChecked,
    onValueChange,
    disabled = false,
    readOnly = false,
    required = false,
    ariaLabel,
    ariaLabelledby,
    ariaDescribedby,
    startContent,
    endContent,
    thumbIcon,
    children,
  }: Props = $props()

  const initial = untrack(() => defaultChecked ?? false)
  let inputRef: HTMLInputElement | undefined = $state(undefined)
  let resolvedChecked = $derived(checked ?? initial)
  let inputValue = $derived(value ?? 'on')

  function sync() {
    if (!inputRef) return
    inputRef.defaultChecked = initial
    inputRef.checked = resolvedChecked
  }
  $effect(sync)
  onMount(() => {
    if (checked === undefined) checked = initial
    const form = inputRef?.form
    if (!form) return
    let active = true
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      checked = initial
      sync()
    })
    form.addEventListener('reset', reset)
    return () => { active = false; form.removeEventListener('reset', reset) }
  })

  function onChange(event: Event) {
    if (disabled || readOnly) { sync(); return }
    checked = (event.target as HTMLInputElement).checked
    sync()
    onValueChange?.(checked)
  }
</script>

<label
  class="switch"
  data-color={color}
  data-size={size}
  data-disabled={disabled ? 'true' : undefined}
  data-readonly={readOnly ? 'true' : undefined}
  data-disable-animation={disableAnimation || undefined}
>
  <input
    bind:this={inputRef}
    class="switch-input"
    type="checkbox"
    role="switch"
    {id}
    {name}
    value={inputValue}
    checked={resolvedChecked}
    {disabled}
    readonly={readOnly || undefined}
    aria-readonly={readOnly ? 'true' : undefined}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
    required={(required && !readOnly) || undefined}
    onclick={event => { if (readOnly) event.preventDefault() }}
    onchange={onChange}
  />
  <span class="switch-wrapper" aria-hidden="true">
    {#if startContent}
      <span class="switch-start-content">{@render startContent()}</span>
    {/if}
    <span class="switch-thumb">
      {#if thumbIcon}
        <span class="switch-thumb-icon">{@render thumbIcon()}</span>
      {/if}
    </span>
    {#if endContent}
      <span class="switch-end-content">{@render endContent()}</span>
    {/if}
  </span>
  {#if children}
    <span class="switch-label">{@render children()}</span>
  {/if}
</label>
