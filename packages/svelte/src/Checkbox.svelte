<script lang="ts">
  import '@umstack/core/css/checkbox'
  import { mergeAriaIds } from '@umstack/core'
  import { getContext, onMount, untrack } from 'svelte'
  import type { CheckboxGroupBinding } from '@umstack/core'
  import type { CheckboxProps } from './checkbox-types.js'
  import { checkboxGroupKey } from './checkbox-group-context.js'

  let {
    color,
    size,
    radius,
    lineThrough,
    disableAnimation,
    name,
    value,
    checked = $bindable(undefined),
    defaultChecked,
    indeterminate = false,
    disabled = false,
    readOnly = false,
    required = false,
    children,
    icon,
    onValueChange,
    class: className,
    ...rest
  }: CheckboxProps = $props()

  const initial = untrack(() => defaultChecked ?? false)
  const group = getContext<CheckboxGroupBinding | undefined>(checkboxGroupKey)
  const groupState = $derived(group?.snapshot)
  const options = $derived(groupState?.options)
  const resolvedDisabled = $derived(Boolean(disabled || options?.disabled))
  const resolvedReadOnly = $derived(Boolean(readOnly || options?.readOnly))
  const resolvedChecked = $derived(groupState ? groupState.value.includes(value ?? 'on') : checked ?? initial)
  const resolvedRequired = $derived(!resolvedReadOnly && (required || (options?.required
    && options.validationBehavior === 'native' && !groupState?.value.length)))

  let inputRef: HTMLInputElement | undefined = $state(undefined)

  function sync() {
    const input = inputRef
    if (!input) return
    input.defaultChecked = groupState ? groupState.defaultValue.includes(value ?? 'on') : initial
    input.checked = resolvedChecked
    input.indeterminate = indeterminate
    input.disabled = resolvedDisabled
    input.required = Boolean(resolvedRequired)
    input.setCustomValidity(resolvedReadOnly ? '' : groupState?.nativeError ?? '')
  }
  $effect(sync)
  onMount(() => {
    if (group) return group.register(sync)
    if (checked === undefined) checked = initial
    const form = inputRef?.form
    if (!form) return
    let active = true
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      checked = initial; sync()
    })
    form.addEventListener('reset', reset)
    return () => { active = false; form.removeEventListener('reset', reset) }
  })

  function onChange(event: Event) {
    const input = event.target as HTMLInputElement
    if (resolvedDisabled || resolvedReadOnly) { sync(); return }
    const next = input.checked
    if (group) group.select(input.value, next)
    else checked = next
    onValueChange?.(next)
    sync()
  }
</script>

<label
  {...rest}
  class={['checkbox', className]}
  data-color={color ?? options?.color}
  data-size={size ?? options?.size}
  data-radius={radius ?? options?.radius}
  data-line-through={(lineThrough ?? options?.lineThrough) || undefined}
  data-disable-animation={(disableAnimation ?? options?.disableAnimation) || undefined}
>
  <span class="checkbox-icon-wrapper">
    <input
      bind:this={inputRef}
      aria-label={rest['aria-label']}
      aria-labelledby={rest['aria-labelledby']}
      class="checkbox-input"
      type="checkbox"
      name={options?.name ?? name}
      {value}
      checked={resolvedChecked}
      disabled={resolvedDisabled || undefined}
      readonly={resolvedReadOnly || undefined}
      required={resolvedRequired || undefined}
      aria-checked={indeterminate ? 'mixed' : undefined}
      aria-readonly={resolvedReadOnly || undefined}
      aria-required={options?.required && options.validationBehavior === 'aria' || undefined}
      aria-invalid={groupState?.invalid || undefined}
      aria-describedby={mergeAriaIds(rest['aria-describedby'], groupState?.helperId)}
      onclick={event => { if (resolvedReadOnly) event.preventDefault() }}
      oninvalid={() => group?.reportInvalid()}
      onchange={onChange}
    />
    <span class="checkbox-icon" aria-hidden="true">
      {#if icon}
        {@render icon()}
      {:else}
        <svg
          viewBox="0 0 24 24"
          width="1em"
          height="1em"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
        >
          <polyline points="4 12 10 18 20 6" />
        </svg>
      {/if}
    </span>
  </span>
  {#if children}
    <span class="checkbox-label">{@render children()}</span>
  {/if}
</label>
