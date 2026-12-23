<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { AutocompleteController, AutocompleteState, cls, mergeAriaIds, xIcon } from '@umstack/core'
  import type { AutocompleteOptions, AutocompleteRow } from '@umstack/core'
  import type { MultiAutocompleteProps } from './multi-autocomplete.js'
  import '@umstack/core/css/autocomplete'

  let {
    items,
    value,
    defaultValue,
    inputValue,
    defaultInputValue,
    open,
    defaultOpen,
    disabledKeys,
    disabled,
    readOnly,
    required,
    allowsCustomValue,
    locale,
    filter,
    loading,
    menuTrigger,
    virtualized,
    itemHeight,
    maxListboxHeight,
    name,
    label,
    errorMessage,
    validationBehavior,
    onSelectionChange,
    onInputChange,
    onOpenChange,
    variant,
    color,
    size,
    radius,
    labelPlacement = 'outside',
    clearable = false,
    placeholder,
    description,
    emptyContent,
    loadingContent,
    startContent,
    endContent,
    selectorIcon,
    clearIcon,
    renderItem,
    renderTag,
    class: className,
    ...rest
  }: MultiAutocompleteProps = $props()

  const componentId = $props.id()
  const id = `${componentId}-autocomplete`
  const accessibleLabel = $derived(rest['aria-label'] || label || 'Suggestions')

  function autocompleteOptions(): AutocompleteOptions {
    return {
      items,
      selectionMode: 'multiple',
      selectedKeys: value,
      defaultSelectedKeys: defaultValue,
      inputValue,
      defaultInputValue,
      open,
      defaultOpen,
      disabledKeys,
      disabled,
      readOnly,
      required,
      allowsCustomValue,
      locale,
      filter,
      loading,
      menuTrigger,
      virtualized,
      itemHeight,
      maxListboxHeight,
      name,
      label: rest['aria-label'] || label || 'Suggestions',
      errorMessage,
      validationBehavior,
      onSelectionChange,
      onInputChange,
      onOpenChange,
    }
  }

  const autocomplete = new AutocompleteState(untrack(autocompleteOptions))
  let version = $state(0)
  let root: HTMLDivElement | undefined = $state()
  let input: HTMLInputElement | undefined = $state()
  let popup: HTMLDivElement | undefined = $state()
  let listbox: HTMLDivElement | undefined = $state()
  let values: HTMLSpanElement | undefined = $state()
  let controller: AutocompleteController | undefined = $state.raw(undefined)

  const snapshot = $derived.by(() => {
    version
    autocomplete.sync(autocompleteOptions())
    const view = autocomplete.window(controller?.scrollTop ?? 0)
    const groups = new Map<string | undefined, AutocompleteRow[]>()
    for (const row of view.rows) {
      let rows = groups.get(row.section)
      if (!rows) {
        rows = []
        groups.set(row.section, rows)
      }
      rows.push(row)
    }
    const error = controller?.error ?? (errorMessage || (validationBehavior === 'aria' ? autocomplete.validationMessage : ''))
    return {
      view,
      groups: [...groups],
      error,
      isOpen: autocomplete.isOpen,
      inputValue: autocomplete.inputValue,
      editable: autocomplete.editable,
      selectedKeys: autocomplete.selectedKeys,
      selectedItems: autocomplete.selectedItems,
      activeKey: autocomplete.activeKey,
      virtualized: autocomplete.virtualized,
      itemHeight: autocomplete.itemHeight,
      maxListboxHeight: autocomplete.maxListboxHeight,
    }
  })

  const status = $derived(
    loading
      ? loadingContent || 'Loading suggestions…'
      : !snapshot.view.total
        ? emptyContent || 'No results found'
        : `${snapshot.view.total} suggestion${snapshot.view.total === 1 ? '' : 's'} available.`,
  )

  const described = $derived(
    mergeAriaIds(
      rest['aria-describedby'],
      description ? `${id}-description` : undefined,
      snapshot.error ? `${id}-error` : undefined,
    ),
  )

  onMount(() => {
    if (!root || !input || !popup || !listbox || !values) return
    const ac = new AbortController()
    const next = new AutocompleteController(
      autocomplete,
      { root, input, popup, listbox, values },
      () => {
        version++
      },
    )
    next.connect(ac.signal)
    controller = next
    next.paint()
    if (validationBehavior === undefined && next.validationBehavior === 'aria') version++
    return () => {
      ac.abort()
      controller = undefined
    }
  })

  $effect(() => {
    snapshot
    controller?.paint()
  })
</script>

<div
  {...rest}
  bind:this={root}
  class={cls('autocomplete-wrapper', className as string | undefined)}
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-disabled={disabled ? 'true' : undefined}
  data-readonly={readOnly ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={snapshot.error ? 'true' : undefined}
  data-multiple="true"
  data-has-value={snapshot.inputValue || snapshot.selectedKeys.length ? 'true' : undefined}
>
  {#if label && labelPlacement !== 'inside'}
    <label class="autocomplete-label" for={`${id}-input`}>{label}</label>
  {/if}
  <div class="autocomplete-main-wrapper">
    <div class="autocomplete-input-wrapper" style={`anchor-name: --${id}`}>
      {#if label && labelPlacement === 'inside'}
        <label class="autocomplete-label" for={`${id}-input`}>{label}</label>
      {/if}
      <div class="autocomplete-control-row">
        <div class="autocomplete-inner-wrapper">
          <span class="autocomplete-start">{#if startContent}{@render startContent()}{/if}</span>
          <div
            class="autocomplete-tags"
            role="group"
            aria-label={`${accessibleLabel} selected values`}
            hidden={!snapshot.selectedKeys.length}
          >
            {#each snapshot.selectedItems as item (item.value)}
              <span class="autocomplete-tag">
                <span>{#if renderTag}{@render renderTag(item)}{:else}{item.label}{/if}</span>
                <button
                  type="button"
                  data-remove-key={item.value}
                  aria-label={`Remove ${item.label}`}
                  disabled={!snapshot.editable || autocomplete.isDisabled(item.value)}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d={xIcon} />
                  </svg>
                </button>
              </span>
            {/each}
          </div>
          <input
            bind:this={input}
            id={`${id}-input`}
            class="autocomplete-input"
            type="text"
            value={snapshot.inputValue}
            {placeholder}
            {disabled}
            readonly={readOnly}
            autocomplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-label={accessibleLabel}
            aria-describedby={described}
            aria-controls={`${id}-listbox`}
            aria-expanded={snapshot.isOpen}
            aria-invalid={snapshot.error ? 'true' : undefined}
          />
          <span class="autocomplete-end">{#if endContent}{@render endContent()}{/if}</span>
        </div>
        <span class="autocomplete-clear" hidden={!clearable || !snapshot.editable}>
          <button
            type="button"
            class="autocomplete-clear-btn"
            data-autocomplete-action="clear"
            aria-label="Clear selection"
          >
            {#if clearIcon}
              {@render clearIcon()}
            {:else}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d={xIcon} />
              </svg>
            {/if}
          </button>
        </span>
        <button
          type="button"
          class="autocomplete-icon"
          data-autocomplete-action="toggle"
          aria-label="Show suggestions"
          aria-haspopup="listbox"
          aria-controls={`${id}-listbox`}
          aria-expanded={snapshot.isOpen}
          {disabled}
          hidden={readOnly}
        >
          {#if selectorIcon}
            {@render selectorIcon()}
          {:else}
            <span aria-hidden="true">⌄</span>
          {/if}
        </button>
      </div>
    </div>
    <div
      bind:this={popup}
      class="autocomplete-listbox"
      popover="auto"
      style={`position-anchor: --${id}; max-height: min(${snapshot.maxListboxHeight}px, 50dvb); --autocomplete-item-height: ${snapshot.itemHeight}px`}
      data-virtualized={snapshot.virtualized ? '' : undefined}
    >
      <div
        bind:this={listbox}
        id={`${id}-listbox`}
        class="autocomplete-items"
        role="listbox"
        aria-label={accessibleLabel}
        style={`padding-block-start: ${snapshot.view.before}px; padding-block-end: ${snapshot.view.after}px`}
      >
        {#each snapshot.groups as [section, rows] (section ?? '')}
          <div role={section ? 'group' : undefined} aria-label={section}>
            {#each rows as row (row.key)}
              {#if row.heading}
                <div class="autocomplete-section-title" aria-hidden="true">{row.heading}</div>
              {:else if row.item}
                {const isSelected = $derived(snapshot.selectedKeys.includes(row.item.value))}
                {const isItemDisabled = $derived(autocomplete.isDisabled(row.item.value))}
                <div
                  id={`${id}-option-${encodeURIComponent(row.item.value)}`}
                  class="autocomplete-item"
                  role="option"
                  data-option-key={row.item.value}
                  aria-label={row.item.label}
                  aria-selected={isSelected}
                  aria-disabled={isItemDisabled || undefined}
                  aria-posinset={row.position}
                  aria-setsize={snapshot.view.total}
                  data-active={snapshot.activeKey === row.item.value ? 'true' : undefined}
                  data-selected={isSelected ? 'true' : undefined}
                  data-disabled={isItemDisabled ? 'true' : undefined}
                >{#if renderItem}{@render renderItem(row.item, isSelected)}{:else}<span class="autocomplete-item-content">{row.item.label}{#if row.item.description}<span class="autocomplete-item-description">{row.item.description}</span>{/if}</span>{/if}</div>
              {/if}
            {/each}
          </div>
        {/each}
      </div>
      <div class="autocomplete-empty" aria-hidden="true" hidden={!loading && !!snapshot.view.total}>{status}</div>
    </div>
    <div class="autocomplete-helper">
      {#if description}
        <span id={`${id}-description`} class="autocomplete-description">{description}</span>
      {/if}
      <span id={`${id}-error`} class="autocomplete-error" aria-live="polite" hidden={!snapshot.error}>{snapshot.error}</span>
    </div>
  </div>
  <span bind:this={values} class="autocomplete-values" hidden></span>
  <span class="autocomplete-announcement" role="status">{snapshot.isOpen ? status : ''}</span>
</div>
