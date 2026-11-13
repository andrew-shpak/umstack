<script lang="ts">
  import { mergeAriaIds } from '@umstack/core'
  import '@umstack/core/css/number-input'
  import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core/types'
  import type { Snippet as SvelteSnippet } from 'svelte'

  const fieldId = $props.id()

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    variant?: InputVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    labelPlacement?: LabelPlacement
    name?: string
    value?: string
    min?: number
    max?: number
    step?: number
    placeholder?: string
    label?: string
    description?: string
    errorMessage?: string
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    hideStepper?: boolean
    fullWidth?: boolean
    startContent?: SvelteSnippet
    endContent?: SvelteSnippet
    onvaluechange?: (value: string) => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    variant = 'flat',
    color = 'default',
    size = 'md',
    radius,
    labelPlacement = 'outside',
    name,
    value = $bindable(''),
    min,
    max,
    step = 1,
    placeholder,
    label,
    description,
    errorMessage,
    disabled = false,
    readOnly = false,
    required = false,
    hideStepper = false,
    fullWidth = true,
    startContent,
    endContent,
    onvaluechange,
  }: Props = $props()

  let inputEl: HTMLInputElement | undefined

  let isInvalid = $derived(!!errorMessage)

  function onInput(e: Event) {
    const val = (e.target as HTMLInputElement).value
    value = val
    onvaluechange?.(val)
  }

  function getStepPrecision(s: number): number {
    const [, decimal = ''] = String(s).split('.')
    return decimal.length
  }

  function handleStep(direction: 1 | -1) {
    if (!inputEl || inputEl.disabled || inputEl.readOnly) return

    const currentValue = parseFloat(inputEl.value) || min || 0
    const precision = getStepPrecision(step)
    let nextValue = Number((currentValue + direction * step).toFixed(precision))

    if (min !== undefined) nextValue = Math.max(nextValue, min)
    if (max !== undefined) nextValue = Math.min(nextValue, max)

    inputEl.value = String(nextValue)
    inputEl.focus()
    value = String(nextValue)
    onvaluechange?.(String(nextValue))
  }
</script>

<div
  class="number-input-wrapper"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={isInvalid ? 'true' : undefined}
  data-full-width={fullWidth ? 'true' : undefined}
>
  {#if label && labelPlacement !== 'inside'}
    <label for={fieldId} class="number-input-label">{label}</label>
  {/if}
  <div class="number-input-field-wrapper">
    {#if label && labelPlacement === 'inside'}
      <label for={fieldId} class="number-input-label">{label}</label>
    {/if}
    <div class="number-input-inner-wrapper">
      {#if startContent}
        {@render startContent()}
      {/if}
      <input
        id={fieldId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)}
        bind:this={inputEl}
        class="number-input"
        type="text"
        inputmode="decimal"
        {name}
        {value}
        {placeholder}
        {disabled}
        readonly={readOnly}
        {required}
        autocomplete="off"
        aria-invalid={isInvalid || undefined}
        {min}
        {max}
        {step}
        oninput={onInput}
      />
      {#if endContent}
        {@render endContent()}
      {/if}
      {#if !hideStepper && !readOnly}
        <div class="number-input-stepper-wrapper">
          <button
            type="button"
            class="number-input-stepper"
            aria-label="Increase value"
            {disabled}
            onclick={() => handleStep(1)}
          >
            <svg class="number-input-stepper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 14l6-6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            class="number-input-stepper"
            aria-label="Decrease value"
            {disabled}
            onclick={() => handleStep(-1)}
          >
            <svg class="number-input-stepper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 10l6 6 6-6" />
            </svg>
          </button>
        </div>
      {/if}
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
