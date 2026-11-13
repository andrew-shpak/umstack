import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { AutocompleteController, AutocompleteState, cls, xIcon } from '@umstack/core'
import type { AutocompleteOptions, AutocompleteItem, AutocompleteRow, InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'
import '@umstack/core/css/autocomplete'

export interface AutocompleteSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
}
export interface AutocompleteFieldProps extends Omit<AutocompleteOptions, 'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange'> {
  'aria-label'?: string
  placeholder?: string
  description?: string
  emptyContent?: string
  loadingContent?: string
  startContent?: RemixNode
  endContent?: RemixNode
  selectorIcon?: RemixNode
  clearIcon?: RemixNode
  renderItem?: (item: AutocompleteItem, selected: boolean) => RemixNode
  renderTag?: (item: AutocompleteItem) => RemixNode
  class?: string
  mix?: MixValue<HTMLDivElement>
}
export interface AutocompleteProps extends AutocompleteFieldProps {
  value?: string
  defaultValue?: string
  onSelectionChange?: (value: string, label: string) => void
}
export interface AutocompleteViewProps extends AutocompleteFieldProps {
  selectedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
}

export function Autocomplete(handle: Handle<AutocompleteProps & { setup?: AutocompleteSetup }>) {
  const setup = handle.props.setup ?? {}

  return () => {
    const props = handle.props
    return <AutocompleteView setup={setup} {...props}
    selectedKeys={props.value === undefined ? undefined : props.value ? [props.value] : []}
    defaultSelectedKeys={props.defaultValue ? [props.defaultValue] : []}
    onSelectionChange={keys => props.onSelectionChange?.(keys[0] ?? '', props.items?.find(item => item.value === keys[0])?.label ?? '')} />
  }
}

/** Shared renderer for the single and multiple selection components. */
export function AutocompleteView(handle: Handle<AutocompleteViewProps & { setup?: AutocompleteSetup & { multiple?: boolean } }>) {
  const setup = handle.props.setup ?? {}

  let props: AutocompleteViewProps = {}
  let state: AutocompleteState | undefined
  let controller: AutocompleteController | undefined
  const id = `${handle.id}-autocomplete`
  const bind = ref((node: HTMLDivElement, signal) => {
    controller = new AutocompleteController(state!, {
      root: node, input: node.querySelector<HTMLInputElement>('.autocomplete-input')!,
      popup: node.querySelector<HTMLElement>('.autocomplete-listbox')!, listbox: node.querySelector<HTMLElement>('[role="listbox"]')!,
      values: node.querySelector<HTMLElement>('.autocomplete-values')!,
    }, () => { void handle.update() })
    controller.connect(signal)
    signal.addEventListener('abort', () => { controller = undefined }, { once: true })
    if (props.validationBehavior === undefined && controller.validationBehavior === 'aria') void handle.update()
  })

  return () => {
    const next = handle.props

    props = next
    const options: AutocompleteOptions = { ...props, selectionMode: setup.multiple ? 'multiple' : 'single', label: props['aria-label'] || props.label || 'Suggestions' }
    if (!state) state = new AutocompleteState(options)
    else state.sync(options)
    const current = state
    const error = controller?.error ?? (props.errorMessage || (props.validationBehavior === 'aria' ? state.validationMessage : ''))
    const described = [props.description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
    const view = state.window(controller?.scrollTop ?? 0)
    const groups = new Map<string | undefined, AutocompleteRow[]>()
    for (const row of view.rows) { const rows = groups.get(row.section) ?? []; rows.push(row); groups.set(row.section, rows) }
    const status = props.loading ? props.loadingContent || 'Loading suggestions…' : !view.total ? props.emptyContent || 'No results found' : `${view.total} suggestion${view.total === 1 ? '' : 's'} available.`
    const label = props.label && <label class="autocomplete-label" for={`${id}-input`}>{props.label}</label>
    handle.queueTask(() => controller?.paint())
    return (
      <div class={cls('autocomplete-wrapper', props.class)} data-variant={setup.variant} data-color={setup.color} data-size={setup.size} data-radius={setup.radius}
        data-label-placement={setup.labelPlacement ?? 'outside'} data-disabled={props.disabled ? 'true' : undefined} data-readonly={props.readOnly ? 'true' : undefined}
        data-required={props.required ? 'true' : undefined} data-invalid={error ? 'true' : undefined} data-multiple={state.multiple ? 'true' : undefined}
        data-has-value={state.inputValue || state.selectedKeys.length ? 'true' : undefined}
        mix={[bind, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        {setup.labelPlacement !== 'inside' && label}
        <div class="autocomplete-main-wrapper">
          <div class="autocomplete-input-wrapper" style={{ 'anchor-name': `--${id}` }}>
            {setup.labelPlacement === 'inside' && label}
            <div class="autocomplete-control-row">
              <div class="autocomplete-inner-wrapper">
                <span class="autocomplete-start">{props.startContent}</span>
                <div class="autocomplete-tags" role="group" aria-label={`${options.label} selected values`} hidden={!state.multiple || !state.selectedKeys.length}>
                  {state.multiple && state.selectedItems.map(item => <span key={item.value} class="autocomplete-tag">
                    <span>{props.renderTag?.(item) ?? item.label}</span>
                    <button type="button" data-remove-key={item.value} aria-label={`Remove ${item.label}`} disabled={!state!.editable || state!.isDisabled(item.value)}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={xIcon} /></svg>
                    </button>
                  </span>)}
                </div>
                <input id={`${id}-input`} class="autocomplete-input" type="text" value={state.inputValue} placeholder={props.placeholder}
                  disabled={props.disabled} readOnly={props.readOnly} autoComplete="off" role="combobox" aria-autocomplete="list" aria-haspopup="listbox"
                  aria-label={options.label} aria-describedby={described} aria-controls={`${id}-listbox`} aria-expanded={state.isOpen} aria-invalid={!!error} />
                <span class="autocomplete-end">{props.endContent}</span>
              </div>
              <span class="autocomplete-clear" hidden={!setup.clearable || !state.editable}>
                <button type="button" class="autocomplete-clear-btn" data-autocomplete-action="clear" aria-label={state.multiple ? 'Clear selection' : 'Clear input'}>
                  {props.clearIcon ?? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={xIcon} /></svg>}
                </button>
              </span>
              <button type="button" class="autocomplete-icon" data-autocomplete-action="toggle" aria-label="Show suggestions" aria-haspopup="listbox"
                aria-controls={`${id}-listbox`} aria-expanded={state.isOpen} disabled={props.disabled} hidden={props.readOnly}>
                {props.selectorIcon ?? <span aria-hidden="true">⌄</span>}
              </button>
            </div>
          </div>
          <div class="autocomplete-listbox" popover="auto" style={{ 'position-anchor': `--${id}`, maxHeight: `min(${state.maxListboxHeight}px, 50dvb)`, '--autocomplete-item-height': `${state.itemHeight}px` }}
            data-virtualized={state.virtualized ? '' : undefined}>
            <div id={`${id}-listbox`} class="autocomplete-items" role="listbox" aria-label={options.label} style={{ paddingBlockStart: `${view.before}px`, paddingBlockEnd: `${view.after}px` }}>
              {[...groups].map(([section, rows]) => <div key={section ?? ''} role={section ? 'group' : undefined} aria-label={section}>
                {rows.map(row => row.heading ? <div key={row.key} class="autocomplete-section-title" aria-hidden="true">{row.heading}</div> : (
                  <div key={row.key} id={`${id}-option-${encodeURIComponent(row.item!.value)}`} class="autocomplete-item" role="option" data-option-key={row.item!.value}
                    aria-label={row.item!.label} aria-selected={current.selectedKeys.includes(row.item!.value)} aria-disabled={current.isDisabled(row.item!.value)}
                    aria-posinset={row.position} aria-setsize={view.total} data-active={current.activeKey === row.item!.value ? 'true' : undefined}
                    data-selected={current.selectedKeys.includes(row.item!.value) ? 'true' : undefined} data-disabled={current.isDisabled(row.item!.value) ? 'true' : undefined}>
                    {props.renderItem ? props.renderItem(row.item!, current.selectedKeys.includes(row.item!.value)) : <span class="autocomplete-item-content">{row.item!.label}
                      {row.item!.description && <span class="autocomplete-item-description">{row.item!.description}</span>}
                    </span>}
                  </div>
                ))}
              </div>)}
            </div>
            <div class="autocomplete-empty" aria-hidden="true" hidden={!props.loading && !!view.total}>{status}</div>
          </div>
          <div class="autocomplete-helper">
            {props.description && <span id={`${id}-description`} class="autocomplete-description">{props.description}</span>}
            <span id={`${id}-error`} class="autocomplete-error" aria-live="polite" hidden={!error}>{error}</span>
          </div>
        </div>
        <span class="autocomplete-values" hidden />
        <span class="autocomplete-announcement" role="status">{state.isOpen ? status : ''}</span>
      </div>
    )
  }
}
