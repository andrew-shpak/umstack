<script lang="ts">
  import { mergeAriaIds } from '@umstack/core'
  import '@umstack/core/css/textarea'
  import { xIcon } from '@umstack/core'
  import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  const fieldId = $props.id()

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    variant?: InputVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    name?: string
    placeholder?: string
    label?: string
    labelPlacement?: LabelPlacement
    description?: string
    errorMessage?: string
    rows?: number
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    clearable?: boolean
    minLength?: number
    maxLength?: number
    value?: string
    start?: Snippet
    end?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    variant,
    color,
    size,
    radius,
    name,
    placeholder,
    label,
    labelPlacement = 'inside',
    description,
    errorMessage,
    rows,
    disabled = false,
    readOnly = false,
    required = false,
    clearable = true,
    minLength,
    maxLength,
    value = $bindable(''),
    start,
    end,
  }: Props = $props()

  let textareaRef: HTMLTextAreaElement | undefined = $state(undefined)
  let isInside = $derived(labelPlacement === 'inside')
  let isInvalid = $derived(!!errorMessage)

  function onInput(event: Event) {
    value = (event.target as HTMLTextAreaElement).value
  }

  function clear() {
    value = ''
    textareaRef?.focus()
  }
</script>

<div
  class="textarea-wrapper"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-disabled={disabled || undefined}
  data-required={required || undefined}
  data-invalid={isInvalid || undefined}
>
  {#if label && !isInside}
    <label for={fieldId} class="textarea-label">{label}</label>
  {/if}
  <div class="textarea-field-wrapper">
    {#if label && isInside}
      <label for={fieldId} class="textarea-label">{label}</label>
    {/if}
    <div class="textarea-inner-wrapper">
      {#if start}{@render start()}{/if}
      <textarea
        id={fieldId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)}
        bind:this={textareaRef}
        class="textarea"
        {name}
        {value}
        {placeholder}
        {rows}
        disabled={disabled || undefined}
        readonly={readOnly || undefined}
        required={required || undefined}
        minlength={minLength}
        maxlength={maxLength}
        aria-invalid={isInvalid || undefined}
        oninput={onInput}
      ></textarea>
      {#if clearable && !disabled && !readOnly}
        <button
          type="button"
          class="clear-button"
          aria-label="Clear textarea"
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
