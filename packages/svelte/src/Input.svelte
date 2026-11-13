<script lang="ts">
  import { mergeAriaIds } from '@umstack/core'
  import '@umstack/core/css/input'
  import { xIcon } from '@umstack/core'
  import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core/types'
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'

  const fieldId = $props.id()

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    variant?: InputVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    type?: string
    name?: string
    placeholder?: string
    label?: string
    labelPlacement?: LabelPlacement
    description?: string
    errorMessage?: string
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    clearable?: boolean
    autoComplete?: HTMLInputAttributes['autocomplete']
    minLength?: number
    maxLength?: number
    min?: number | string
    max?: number | string
    step?: number | string
    pattern?: string
    value?: string
    start?: Snippet
    end?: Snippet
    onClear?: () => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    variant,
    color,
    size,
    radius,
    type = 'text',
    name,
    placeholder,
    label,
    labelPlacement = 'outside',
    description,
    errorMessage,
    disabled = false,
    readOnly = false,
    required = false,
    clearable = true,
    autoComplete,
    minLength,
    maxLength,
    min,
    max,
    step,
    pattern,
    value = $bindable(''),
    start,
    end,
    onClear,
  }: Props = $props()

  let inputRef: HTMLInputElement | undefined = $state(undefined)
  let isInside = $derived(labelPlacement === 'inside')
  let isInvalid = $derived(!!errorMessage)

  function onInput(event: Event) {
    value = (event.target as HTMLInputElement).value
  }

  function clear() {
    value = ''
    inputRef?.focus()
    onClear?.()
  }
</script>

<div
  class="input-wrapper"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={isInvalid ? 'true' : undefined}
>
  {#if label && !isInside}
    <label for={fieldId} class="input-label">{label}</label>
  {/if}
  <div class="input-field-wrapper">
    {#if label && isInside}
      <label for={fieldId} class="input-label">{label}</label>
    {/if}
    <div class="input-inner-wrapper">
      {#if start}{@render start()}{/if}
      <input
        id={fieldId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)}
        bind:this={inputRef}
        class="input"
        {type}
        {name}
        {value}
        placeholder={placeholder ?? ' '}
        disabled={disabled || undefined}
        readonly={readOnly || undefined}
        required={required || undefined}
        autocomplete={autoComplete}
        minlength={minLength}
        maxlength={maxLength}
        min={min != null ? String(min) : undefined}
        max={max != null ? String(max) : undefined}
        step={step != null ? String(step) : undefined}
        {pattern}
        aria-invalid={isInvalid || undefined}
        oninput={onInput}
      />
      {#if clearable && !disabled && !readOnly}
        <button
          type="button"
          class="input-clear-btn"
          aria-label="Clear input"
          onclick={clear}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
        </button>
      {/if}
      {#if end}{@render end()}{/if}
    </div>
  </div>
  {#if errorMessage || description}
    <div class="input-helper" id={`${fieldId}-helper`}>
      {#if errorMessage}
        <p class="input-error">{errorMessage}</p>
      {:else if description}
        <p class="input-description">{description}</p>
      {/if}
    </div>
  {/if}
</div>
