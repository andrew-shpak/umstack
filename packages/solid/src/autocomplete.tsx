import '@umstack/core/css/autocomplete'
import { createEffect, createMemo, createSignal, createUniqueId, flush, For, omit, onSettled, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { AutocompleteController, AutocompleteState, cls, mergeAriaIds, xIcon } from '@umstack/core'
import type {
  AccessibilityProps,
  AutocompleteItem,
  AutocompleteOptions,
  AutocompleteRow,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
} from '@umstack/core'

export interface AutocompleteFieldProps
  extends Omit<AutocompleteOptions, 'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange'>,
    AccessibilityProps {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  placeholder?: string
  description?: string
  emptyContent?: string
  loadingContent?: string
  startContent?: JSX.Element
  endContent?: JSX.Element
  selectorIcon?: JSX.Element
  clearIcon?: JSX.Element
  renderItem?: (item: AutocompleteItem, selected: boolean) => JSX.Element
  renderTag?: (item: AutocompleteItem) => JSX.Element
  class?: string
  ref?: JSX.Ref<HTMLDivElement>
}

export interface AutocompleteProps extends AutocompleteFieldProps {
  value?: string
  defaultValue?: string
  onSelectionChange?: (value: string, label: string) => void
}

export interface AutocompleteViewProps extends AutocompleteFieldProps {
  multiple?: boolean
  selectedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
}

export function Autocomplete(props: AutocompleteProps) {
  const passthrough = omit(props, 'value', 'defaultValue', 'onSelectionChange')
  return (
    <AutocompleteView
      {...passthrough}
      selectedKeys={props.value === undefined ? undefined : props.value ? [props.value] : []}
      defaultSelectedKeys={props.defaultValue ? [props.defaultValue] : []}
      onSelectionChange={keys =>
        props.onSelectionChange?.(
          keys[0] ?? '',
          props.items?.find(item => item.value === keys[0])?.label ?? '',
        )
      }
    />
  )
}

function readAutocompleteOptions(props: AutocompleteViewProps): AutocompleteOptions {
  return {
    items: props.items,
    selectionMode: props.multiple ? 'multiple' : 'single',
    selectedKeys: props.selectedKeys,
    defaultSelectedKeys: props.defaultSelectedKeys,
    inputValue: props.inputValue,
    defaultInputValue: props.defaultInputValue,
    open: props.open,
    defaultOpen: props.defaultOpen,
    disabledKeys: props.disabledKeys,
    disabled: props.disabled,
    readOnly: props.readOnly,
    required: props.required,
    allowsCustomValue: props.allowsCustomValue,
    locale: props.locale,
    filter: props.filter,
    loading: props.loading,
    menuTrigger: props.menuTrigger,
    virtualized: props.virtualized,
    itemHeight: props.itemHeight,
    maxListboxHeight: props.maxListboxHeight,
    name: props.name,
    label: props['aria-label'] || props.label || 'Suggestions',
    errorMessage: props.errorMessage,
    validationBehavior: props.validationBehavior,
    onSelectionChange: keys => props.onSelectionChange?.(keys),
    onInputChange: value => props.onInputChange?.(value),
    onOpenChange: open => props.onOpenChange?.(open),
  }
}

/** Shared renderer for single and multiple selection autocomplete components. */
export function AutocompleteView(props: AutocompleteViewProps) {
  const id = `${createUniqueId().replace(/[^a-zA-Z0-9_-]/g, '-')}-autocomplete`
  const state = untrack(() => new AutocompleteState(readAutocompleteOptions(props)))
  const [version, setVersion] = createSignal(0)

  let controller: AutocompleteController | undefined
  let rootEl: HTMLDivElement | undefined
  let inputEl: HTMLInputElement | undefined
  let popupEl: HTMLDivElement | undefined
  let listboxEl: HTMLDivElement | undefined
  let valuesEl: HTMLSpanElement | undefined

  const triggerRender = () => {
    setVersion(value => value + 1)
    flush()
    controller?.paint()
  }

  const snapshot = createMemo(() => {
    version()
    const options = readAutocompleteOptions(props)
    state.sync(options)
    const error = controller?.error ?? (props.errorMessage || (props.validationBehavior === 'aria' ? state.validationMessage : ''))
    const described = mergeAriaIds(
      props['aria-describedby'],
      props.description ? `${id}-description` : undefined,
      error ? `${id}-error` : undefined,
    )
    const view = state.window(controller?.scrollTop ?? 0)
    const groups = new Map<string | undefined, AutocompleteRow[]>()
    for (const row of view.rows) {
      let rows = groups.get(row.section)
      if (!rows) {
        rows = []
        groups.set(row.section, rows)
      }
      rows.push(row)
    }
    const selectedKeys = state.selectedKeys
    const selectedItems = state.selectedItems
    const status = props.loading
      ? props.loadingContent || 'Loading suggestions…'
      : !view.total
        ? props.emptyContent || 'No results found'
        : `${view.total} suggestion${view.total === 1 ? '' : 's'} available.`

    return {
      labelText: options.label!,
      error,
      described,
      view,
      groups,
      sectionKeys: [...groups.keys()],
      multiple: state.multiple,
      editable: state.editable,
      isOpen: state.isOpen,
      inputValue: state.inputValue,
      activeKey: state.activeKey,
      selectedKeys,
      selectedKeySet: new Set(selectedKeys),
      selectedItemMap: new Map(selectedItems.map(item => [item.value, item])),
      maxListboxHeight: state.maxListboxHeight,
      itemHeight: state.itemHeight,
      virtualized: state.virtualized,
      status,
    }
  })

  createEffect(snapshot, () => untrack(() => { controller?.paint() }))

  onSettled(() => {
    if (!rootEl || !inputEl || !popupEl || !listboxEl || !valuesEl) return
    const abort = new AbortController()
    const instance = new AutocompleteController(
      state,
      { root: rootEl, input: inputEl, popup: popupEl, listbox: listboxEl, values: valuesEl },
      triggerRender,
    )
    controller = instance
    instance.connect(abort.signal)
    instance.paint()
    if (props.validationBehavior === undefined && instance.validationBehavior === 'aria') {
      setVersion(value => value + 1)
    }
    return () => {
      abort.abort()
      if (controller === instance) controller = undefined
    }
  })

  const labelPlacement = () => props.labelPlacement ?? 'outside'

  const renderLabel = () => (
    <Show when={props.label}>
      <label class="autocomplete-label" for={`${id}-input`}>{props.label}</label>
    </Show>
  )

  return (
    <div
      ref={node => {
        rootEl = node
        untrack(() => { if (typeof props.ref === 'function') props.ref(node) })
      }}
      class={cls('autocomplete-wrapper', props.class)}
      data-variant={props.variant}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      data-label-placement={labelPlacement()}
      data-disabled={props.disabled ? 'true' : undefined}
      data-readonly={props.readOnly ? 'true' : undefined}
      data-required={props.required ? 'true' : undefined}
      data-invalid={snapshot().error ? 'true' : undefined}
      data-multiple={snapshot().multiple ? 'true' : undefined}
      data-has-value={snapshot().inputValue || snapshot().selectedKeys.length ? 'true' : undefined}
    >
      <Show when={labelPlacement() !== 'inside'}>{renderLabel()}</Show>
      <div class="autocomplete-main-wrapper">
        <div class="autocomplete-input-wrapper" style={{ 'anchor-name': `--${id}` } as JSX.CSSProperties}>
          <Show when={labelPlacement() === 'inside'}>{renderLabel()}</Show>
          <div class="autocomplete-control-row">
            <div class="autocomplete-inner-wrapper">
              <span class="autocomplete-start">{props.startContent}</span>
              <div
                class="autocomplete-tags"
                role="group"
                aria-label={`${snapshot().labelText} selected values`}
                hidden={!snapshot().multiple || !snapshot().selectedKeys.length}
              >
                <Show when={snapshot().multiple}>
                  <For each={snapshot().selectedKeys}>{key => {
                    const item = createMemo<AutocompleteItem>(prev => snapshot().selectedItemMap.get(key) ?? prev!)
                    return (
                      <span class="autocomplete-tag">
                        <span>{props.renderTag ? props.renderTag(item()) : item().label}</span>
                        <button
                          type="button"
                          data-remove-key={item().value}
                          aria-label={`Remove ${item().label}`}
                          disabled={!snapshot().editable || state.isDisabled(item().value)}
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d={xIcon} />
                          </svg>
                        </button>
                      </span>
                    )
                  }}</For>
                </Show>
              </div>
              <input
                ref={node => { inputEl = node }}
                id={`${id}-input`}
                class="autocomplete-input"
                type="text"
                placeholder={props.placeholder}
                disabled={props.disabled}
                readonly={props.readOnly}
                autocomplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-label={snapshot().labelText}
                aria-labelledby={props['aria-labelledby']}
                aria-describedby={snapshot().described}
                aria-controls={`${id}-listbox`}
                aria-expanded={snapshot().isOpen ? 'true' : 'false'}
                aria-invalid={snapshot().error ? 'true' : 'false'}
              />
              <span class="autocomplete-end">{props.endContent}</span>
            </div>
            <span class="autocomplete-clear" hidden={!props.clearable || !snapshot().editable}>
              <button
                type="button"
                class="autocomplete-clear-btn"
                data-autocomplete-action="clear"
                aria-label={snapshot().multiple ? 'Clear selection' : 'Clear input'}
              >
                {props.clearIcon ?? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d={xIcon} />
                  </svg>
                )}
              </button>
            </span>
            <button
              type="button"
              class="autocomplete-icon"
              data-autocomplete-action="toggle"
              aria-label="Show suggestions"
              aria-haspopup="listbox"
              aria-controls={`${id}-listbox`}
              aria-expanded={snapshot().isOpen ? 'true' : 'false'}
              disabled={props.disabled}
              hidden={props.readOnly}
            >
              {props.selectorIcon ?? <span aria-hidden="true">⌄</span>}
            </button>
          </div>
        </div>
        <div
          ref={node => { popupEl = node }}
          class="autocomplete-listbox"
          popover="auto"
          style={{
            'position-anchor': `--${id}`,
            'max-height': `min(${snapshot().maxListboxHeight}px, 50dvb)`,
            '--autocomplete-item-height': `${snapshot().itemHeight}px`,
          } as JSX.CSSProperties}
          data-virtualized={snapshot().virtualized ? '' : undefined}
        >
          <div
            ref={node => { listboxEl = node }}
            id={`${id}-listbox`}
            class="autocomplete-items"
            role="listbox"
            aria-label={snapshot().labelText}
            style={{
              'padding-block-start': `${snapshot().view.before}px`,
              'padding-block-end': `${snapshot().view.after}px`,
            } as JSX.CSSProperties}
          >
            <For each={snapshot().sectionKeys}>{sectionKey => {
              const sectionRows = createMemo(() => snapshot().groups.get(sectionKey) ?? [])
              const rowMap = createMemo(() => new Map(sectionRows().map(row => [row.key, row])))
              const rowKeys = createMemo(() => sectionRows().map(row => row.key))
              return (
                <div role={sectionKey ? 'group' : undefined} aria-label={sectionKey}>
                  <For each={rowKeys()}>{rowKey => {
                    const row = createMemo<AutocompleteRow>(prev => rowMap().get(rowKey) ?? prev!)
                    const isHeading = untrack(() => rowKey.startsWith('section:'))
                    if (isHeading) {
                      return <div class="autocomplete-section-title" aria-hidden="true">{row().heading}</div>
                    }
                    const item = () => row().item!
                    const isSelected = () => snapshot().selectedKeySet.has(item().value)
                    const isDisabled = () => state.isDisabled(item().value)
                    return (
                      <div
                        id={`${id}-option-${encodeURIComponent(item().value)}`}
                        class="autocomplete-item"
                        role="option"
                        data-option-key={item().value}
                        aria-label={item().label}
                        aria-selected={isSelected() ? 'true' : 'false'}
                        aria-disabled={isDisabled() ? 'true' : 'false'}
                        aria-posinset={row().position}
                        aria-setsize={snapshot().view.total}
                        data-active={snapshot().activeKey === item().value ? 'true' : undefined}
                        data-selected={isSelected() ? 'true' : undefined}
                        data-disabled={isDisabled() ? 'true' : undefined}
                      >
                        {props.renderItem
                          ? props.renderItem(item(), isSelected())
                          : (
                            <span class="autocomplete-item-content">
                              {item().label}
                              <Show when={item().description}>
                                <span class="autocomplete-item-description">{item().description}</span>
                              </Show>
                            </span>
                          )}
                      </div>
                    )
                  }}</For>
                </div>
              )
            }}</For>
          </div>
          <div class="autocomplete-empty" aria-hidden="true" hidden={!props.loading && !!snapshot().view.total}>
            {snapshot().status}
          </div>
        </div>
        <div class="autocomplete-helper">
          <Show when={props.description}>
            <span id={`${id}-description`} class="autocomplete-description">{props.description}</span>
          </Show>
          <span id={`${id}-error`} class="autocomplete-error" aria-live="polite" hidden={!snapshot().error}>
            {snapshot().error}
          </span>
        </div>
      </div>
      <span ref={node => { valuesEl = node }} class="autocomplete-values" hidden />
      <span class="autocomplete-announcement" role="status">{snapshot().isOpen ? snapshot().status : ''}</span>
    </div>
  )
}
