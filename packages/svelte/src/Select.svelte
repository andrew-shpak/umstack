<script lang="ts">
  import { untrack } from 'svelte'
  import '@umstack/core/css/select'
  import { xIcon } from '@umstack/core'
  import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

  interface Props {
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
    value = $bindable(''),
    defaultValue,
    options = [],
    disabled = false,
    required = false,
    clearable = false,
    onSelectionChange,
  }: Props = $props()

  let wrapperRef: HTMLElement | undefined = $state(undefined)
  let fieldRef: HTMLElement | undefined = $state(undefined)
  let listboxRef: HTMLElement | undefined = $state(undefined)
  let isOpen = $state(false)
  let activeIndex = $state(-1)

  const id = `select-${crypto.randomUUID().slice(0, 8)}`
  const listboxId = `${id}-listbox`
  const anchorName = `--select-anchor-${id}`

  // Initialize from defaultValue
  untrack(() => {
    if (defaultValue && !value) value = defaultValue
  })

  let resolvedLabel = $derived(options.find((o) => o.value === value)?.label ?? '')
  let isInvalid = $derived(errorMessage != null && errorMessage !== '')
  let isInside = $derived(labelPlacement === 'inside')

  function syncPopover(show: boolean) {
    if (!listboxRef) return
    try {
      if (show && !listboxRef.matches(':popover-open')) listboxRef.showPopover()
      else if (!show && listboxRef.matches(':popover-open')) listboxRef.hidePopover()
    } catch {}
  }

  function open() {
    if (isOpen) return
    isOpen = true
    activeIndex = options.findIndex((o) => o.value === value)
    syncPopover(true)
  }

  function close() {
    if (!isOpen) return
    isOpen = false
    activeIndex = -1
    syncPopover(false)
  }

  function selectOption(index: number) {
    const option = options[index]
    if (!option || option.disabled) return
    value = option.value
    onSelectionChange?.(option.value, option.label)
    close()
  }

  function clearSelection() {
    value = ''
    onSelectionChange?.('', '')
    close()
    fieldRef?.focus()
  }

  function handleFieldClick() {
    if (disabled) return
    if (isOpen) close()
    else open()
  }

  function handleFocusOut() {
    requestAnimationFrame(() => {
      if (wrapperRef && !wrapperRef.contains(document.activeElement)) {
        close()
      }
    })
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (disabled) return
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (isOpen && activeIndex >= 0) selectOption(activeIndex)
        else { if (isOpen) close(); else open() }
        break
      case 'ArrowDown':
        e.preventDefault()
        if (!isOpen) { open(); return }
        for (let i = activeIndex + 1; i < options.length; i++) {
          if (!options[i].disabled) { activeIndex = i; return }
        }
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!isOpen) { open(); return }
        for (let i = activeIndex - 1; i >= 0; i--) {
          if (!options[i].disabled) { activeIndex = i; return }
        }
        break
      case 'Escape':
        if (isOpen) { e.preventDefault(); close() }
        break
      case 'Home':
        if (isOpen) {
          e.preventDefault()
          for (let i = 0; i < options.length; i++) {
            if (!options[i].disabled) { activeIndex = i; return }
          }
        }
        break
      case 'End':
        if (isOpen) {
          e.preventDefault()
          for (let i = options.length - 1; i >= 0; i--) {
            if (!options[i].disabled) { activeIndex = i; return }
          }
        }
        break
    }
  }
</script>

<div
  bind:this={wrapperRef}
  class="select-wrapper"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={isInvalid ? 'true' : undefined}
  data-has-value={value ? 'true' : undefined}
  onfocusout={handleFocusOut}
>
  {#if label && !isInside}
    <span id="{id}-label" class="select-label">{label}</span>
  {/if}
  <div class="select-main-wrapper">
    <input type="hidden" {name} {value} />
    <div
      bind:this={fieldRef}
      class="select-field-wrapper"
      style="anchor-name: {anchorName}"
      role="combobox"
      aria-labelledby={label ? `${id}-label` : undefined}
      tabindex={disabled ? -1 : 0}
      data-open={isOpen ? 'true' : undefined}
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-controls={listboxId}
      aria-invalid={isInvalid || undefined}
      aria-disabled={disabled || undefined}
      onclick={handleFieldClick}
      onkeydown={handleKeyDown}
    >
      {#if label && isInside}
        <span id="{id}-label" class="select-label">{label}</span>
      {/if}
      <div class="select-control-row">
        <span class={resolvedLabel ? 'select-value' : 'select-value select-placeholder'}>
          {resolvedLabel || placeholder || ''}
        </span>
        {#if clearable && !disabled}
          <span class="select-clear">
            <button type="button" class="select-clear-btn" aria-label="Clear selection"
              onmousedown={(e) => { e.preventDefault(); e.stopPropagation() }}
              onclick={(e) => { e.stopPropagation(); clearSelection() }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d={xIcon} />
              </svg>
            </button>
          </span>
        {/if}
        <span class="select-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
            <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
          </svg>
        </span>
      </div>
    </div>
    <div
      bind:this={listboxRef}
      id={listboxId}
      class="select-listbox"
      popover="manual"
      role="listbox"
      style="position-anchor: {anchorName}"
    >
      {#each options as option, index (option.value)}
        <div
          class="select-option"
          role="option"
          tabindex="-1"
          id="{listboxId}-option-{index}"
          data-value={option.value}
          data-disabled={option.disabled ? 'true' : undefined}
          data-selected={value === option.value ? 'true' : undefined}
          data-active={activeIndex === index ? 'true' : undefined}
          aria-selected={value === option.value || undefined}
          onmousedown={(e) => { e.preventDefault(); selectOption(index) }}
        >
          {option.label}
        </div>
      {/each}
    </div>
    {#if errorMessage || description}
      <div class="select-helper">
        {#if errorMessage}
          <span class="select-error">{errorMessage}</span>
        {:else if description}
          <span class="select-description">{description}</span>
        {/if}
      </div>
    {/if}
  </div>
</div>
