<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { cls, DateFieldState, dateSegmentKey, mergeAriaIds, parseDateValue, xIcon } from '@umstack/core'
  import type { DateFieldOptions, DateSegmentType } from '@umstack/core'
  import type { DateInputProps } from './date-input.js'
  import '@umstack/core/css/date-input'

  let {
    value,
    defaultValue,
    placeholderValue,
    locale,
    calendar,
    granularity,
    hourCycle,
    timeZone,
    hideTimeZone,
    min,
    max,
    unavailableDates,
    isDateUnavailable,
    disabled,
    readOnly,
    required,
    variant,
    color,
    size,
    radius,
    labelPlacement = 'outside',
    clearable = false,
    fullWidth = true,
    name,
    label,
    description,
    errorMessage,
    placeholder,
    validationBehavior,
    onValueChange,
    startContent,
    endContent,
    class: className,
    onfocusout,
    ...rest
  }: DateInputProps = $props()

  const componentId = $props.id()
  const id = `${componentId}-date-input`
  function fieldOptions(): DateFieldOptions {
    return {
      value,
      defaultValue,
      placeholderValue,
      locale,
      calendar,
      granularity,
      hourCycle,
      timeZone,
      hideTimeZone,
      min,
      max,
      unavailableDates,
      isDateUnavailable,
      disabled,
      readOnly,
      required,
    }
  }

  const fieldState = new DateFieldState(untrack(fieldOptions))
  let version = $state(0)
  let showValidation = $state(false)
  let editing: { type: string; text: string } | undefined = $state(undefined)
  let noValidate = $state(false)
  let root: HTMLDivElement | undefined = $state()
  let proxy: HTMLInputElement | undefined = $state()

  const snapshot = $derived.by(() => {
    version
    fieldState.sync(fieldOptions())
    return {
      segments: fieldState.segments,
      empty: fieldState.empty,
      serializedValue: fieldState.serializedValue,
      validationMessage: fieldState.validationMessage,
    }
  })

  const accessibleName = $derived(rest['aria-label'] || label || 'Date')
  const behavior = $derived(validationBehavior ?? (noValidate ? 'aria' : 'native'))
  const validation = $derived(errorMessage || snapshot.validationMessage)
  const error = $derived(errorMessage || (showValidation || behavior === 'aria' ? validation : ''))
  const resolvedDescription = $derived(description ?? (snapshot.empty ? placeholder : undefined))
  const described = $derived(
    mergeAriaIds(
      rest['aria-describedby'],
      resolvedDescription ? `${id}-description` : undefined,
      error ? `${id}-error` : undefined,
    ),
  )
  const firstSegment = $derived(snapshot.segments.find((segment) => segment.editable)?.type)

  function syncProxy() {
    if (!proxy) return
    const currentBehavior = validationBehavior ?? (noValidate ? 'aria' : 'native')
    const currentValidation = errorMessage || fieldState.validationMessage
    proxy.value = fieldState.serializedValue
    proxy.required = currentBehavior === 'native' && !!required
    proxy.setCustomValidity(currentBehavior === 'native' ? currentValidation : '')
  }

  function commit(nextValue?: string) {
    syncProxy()
    version++
    if (nextValue !== undefined) onValueChange?.(nextValue)
  }

  function focusFirstSegment() {
    void tick().then(() => {
      root?.querySelector<HTMLInputElement>('[data-segment]')?.focus()
    })
  }

  function moveSegment(input: HTMLInputElement, direction: number) {
    void tick().then(() => {
      if (!root) return
      const fields = [...root.querySelectorAll<HTMLInputElement>('[data-segment]')]
      fields[fields.indexOf(input) + direction]?.focus()
    })
  }

  $effect(() => {
    snapshot
    behavior
    validation
    required
    syncProxy()
  })

  onMount(() => {
    const form = root?.closest('form')
    if (!form) return
    let active = true
    const updateForm = () => {
      noValidate = form.noValidate
    }
    const onReset = (event: Event) => {
      setTimeout(() => {
        if (!active || event.defaultPrevented) return
        editing = undefined
        fieldState.reset()
        showValidation = false
        syncProxy()
        version++
      }, 0)
    }
    updateForm()
    form.addEventListener('reset', onReset)
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    return () => {
      active = false
      form.removeEventListener('reset', onReset)
      observer.disconnect()
    }
  })

  function handleFocusout(event: FocusEvent & { currentTarget: EventTarget & HTMLDivElement }) {
    onfocusout?.(event)
    if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return
    queueMicrotask(() => {
      if (root && !root.contains(document.activeElement)) showValidation = true
    })
  }

  function handleSegmentInput(segmentType: DateSegmentType, input: HTMLInputElement) {
    editing = { type: segmentType, text: input.value }
    showValidation = true
    snapshot
    const result = fieldState.input(segmentType, editing.text)
    commit(result.value)
    if (result.advance) moveSegment(input, 1)
  }

  function handleSegmentKeydown(segmentType: DateSegmentType, event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const input = event.currentTarget
    snapshot
    const result = dateSegmentKey(
      fieldState,
      segmentType,
      event.key,
      getComputedStyle(input).direction === 'rtl',
    )
    if (!result.handled) return
    event.preventDefault()
    editing = undefined
    showValidation = true
    commit(result.value)
    if (result.move) moveSegment(input, result.move)
    else void tick().then(() => (document.activeElement as HTMLInputElement | null)?.select?.())
  }

  function handleSegmentPaste(event: ClipboardEvent) {
    const pasted = event.clipboardData?.getData('text').trim()
    if (!pasted || !parseDateValue(pasted) || disabled || readOnly) return
    event.preventDefault()
    editing = undefined
    snapshot
    commit(fieldState.setValue(pasted))
  }

  function handleClear() {
    editing = undefined
    showValidation = true
    snapshot
    commit(fieldState.clear())
    focusFirstSegment()
  }
</script>

<div
  {...rest}
  bind:this={root}
  class={cls('date-input date-picker-wrapper', className as string | undefined)}
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-full-width={fullWidth ? 'true' : undefined}
  data-has-value={!snapshot.empty ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={error ? 'true' : undefined}
  onfocusout={handleFocusout}
>
  {#if label && labelPlacement !== 'inside'}
    <label class="date-picker-label" id={`${id}-label`} for={firstSegment ? `${id}-${firstSegment}` : undefined}>{label}</label>
  {/if}
  <div class="date-picker-field-wrapper">
    {#if label && labelPlacement === 'inside'}
      <label class="date-picker-label" id={`${id}-label`} for={firstSegment ? `${id}-${firstSegment}` : undefined}>{label}</label>
    {/if}
    <div class="date-picker-field">
      <span class="date-input-start">{#if startContent}{@render startContent()}{/if}</span>
      <div class="date-input-segments" role="group" aria-label={accessibleName}>
        {#each snapshot.segments as segment, index (segment.editable ? segment.type : `${segment.type}-${index}`)}
          {#if segment.editable}
            <input
              type="text"
              id={`${id}-${segment.type}`}
              class="date-input-segment"
              data-segment={segment.type}
              role="spinbutton"
              inputmode={segment.type === 'dayPeriod' ? 'text' : 'numeric'}
              autocomplete="off"
              value={editing?.type === segment.type ? editing.text : segment.text}
              placeholder={segment.placeholder}
              size={Math.max(segment.placeholder?.length ?? 2, segment.text.length)}
              maxlength={segment.type === 'dayPeriod' ? 16 : String(segment.max).length}
              {disabled}
              readonly={readOnly}
              aria-label={`${accessibleName} ${segment.label}`}
              aria-describedby={described}
              aria-invalid={error ? 'true' : undefined}
              aria-valuemin={segment.min}
              aria-valuemax={segment.max}
              aria-valuenow={segment.value}
              aria-valuetext={segment.valueText || 'Empty'}
              onfocus={(event) => event.currentTarget.select()}
              onblur={() => { editing = undefined }}
              oninput={(event) => handleSegmentInput(segment.type as DateSegmentType, event.currentTarget)}
              onkeydown={(event) => handleSegmentKeydown(segment.type as DateSegmentType, event)}
              onpaste={handleSegmentPaste}
            />
          {:else}
            <span aria-hidden="true">{segment.text}</span>
          {/if}
        {/each}
      </div>
      {#if clearable && !snapshot.empty}
        <button
          type="button"
          class="date-picker-clear-btn"
          aria-label="Clear date"
          disabled={disabled || readOnly}
          onclick={handleClear}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d={xIcon} />
          </svg>
        </button>
      {/if}
      <span class="date-input-end">{#if endContent}{@render endContent()}{/if}</span>
    </div>
  </div>
  <input
    bind:this={proxy}
    type="text"
    class="date-input-proxy"
    {name}
    value={snapshot.serializedValue}
    tabindex={-1}
    aria-hidden="true"
    {disabled}
    readonly={readOnly}
    required={behavior === 'native' && required}
    oninvalid={(event) => {
      event.preventDefault()
      showValidation = true
      focusFirstSegment()
    }}
  />
  {#if resolvedDescription}
    <p id={`${id}-description`} class="date-picker-description">{resolvedDescription}</p>
  {/if}
  <p id={`${id}-error`} class="date-picker-error" aria-live="polite" hidden={!error}>{error}</p>
</div>
