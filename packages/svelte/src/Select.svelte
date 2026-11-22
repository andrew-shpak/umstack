<script lang="ts">
  import { untrack } from 'svelte'
  import '@umstack/core/css/select'
  import { mergeAriaIds, NativeSelectController } from '@umstack/core'
  import type { AccessibilityProps, InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

  interface Props extends AccessibilityProps {
    variant?: InputVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    labelPlacement?: LabelPlacement
    name?: string
    label?: string
    placeholder?: string
    description?: string
    errorMessage?: string
    value?: string
    defaultValue?: string
    options?: SelectOption[]
    disabled?: boolean
    required?: boolean
    clearable?: boolean
    onSelectionChange?: (value: string, label: string) => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    variant,
    color,
    size,
    radius,
    labelPlacement = 'outside',
    name,
    label,
    placeholder,
    description,
    errorMessage,
    value = $bindable(),
    defaultValue,
    options = [],
    disabled = false,
    required = false,
    clearable = false,
    onSelectionChange,
  }: Props = $props()


  untrack(() => { if (value === undefined && defaultValue !== undefined) value = defaultValue })
  const id = $props.id()
  const helperId = `${id}-helper`
  let revision = $state(0)
  let field: HTMLSelectElement
  const controller = new NativeSelectController({
    defaultValue: untrack(() => defaultValue),
    getValue: () => value,
    getOptions: () => options,
    isDisabled: () => disabled,
    onValueRequest: next => { value = next },
    onSelectionChange: (next, label) => onSelectionChange?.(next, label),
    onUpdate: () => { revision++ },
  })
  let resolvedValue = $derived.by(() => { revision; return controller.value })
  $effect(() => controller.connect(field))
  $effect(() => { resolvedValue; options; controller.sync() })
</script>

<div class="select-wrapper" data-variant={variant} data-color={color} data-size={size} data-radius={radius}
  data-label-placement={labelPlacement} data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined} data-invalid={errorMessage ? 'true' : undefined}
  data-has-value={resolvedValue ? 'true' : undefined}>
  {#if label && labelPlacement !== 'inside'}<label for={id} class="select-label">{label}</label>{/if}
  <div class="select-main-wrapper"><div class="select-field-wrapper">
    {#if label && labelPlacement === 'inside'}<label for={id} class="select-label">{label}</label>{/if}
    <div class="select-control-row">
      <select bind:this={field} {id} class="select-native" {name} value={resolvedValue} {disabled} {required}
        aria-label={ariaLabel ?? (label ? undefined : placeholder)} aria-labelledby={ariaLabelledby}
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={mergeAriaIds(errorMessage || description ? helperId : undefined, ariaDescribedby)}>
        <option value="">{placeholder ?? ''}</option>
        {#if resolvedValue && !options.some(option => option.value === resolvedValue)}<option value={resolvedValue} hidden></option>{/if}
        {#each options.filter(option => option.value !== '') as option (option.value)}
          <option value={option.value} disabled={option.disabled}>{option.label}</option>
        {/each}
      </select>
      {#if clearable && !disabled}<button type="button" class="select-clear-btn" aria-label="Clear selection" onclick={() => controller.clear()}>×</button>{/if}
    </div>
  </div>
  {#if errorMessage || description}<div class="select-helper" id={helperId}>
    <span class={errorMessage ? 'select-error' : 'select-description'}>{errorMessage || description}</span>
  </div>{/if}</div>
</div>
