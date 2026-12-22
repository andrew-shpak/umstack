import '@umstack/core/css/autocomplete'
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core'
import { AutocompleteController, AutocompleteState, cls, xIcon } from '@umstack/core'
import type {
  AutocompleteItem,
  AutocompleteOptions,
  AutocompleteRow,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
} from '@umstack/core'

export type { AutocompleteItem, AutocompleteOptions, AutocompleteRow }

let nextMultiAutocompleteId = 0

interface OptionGroup {
  section: string | undefined
  rows: AutocompleteRow[]
}

@Component({
  selector: 'um-multi-autocomplete',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      #rootEl
      [class]="cls('autocomplete-wrapper', class())"
      [attr.data-variant]="variant() ?? null"
      [attr.data-color]="color() ?? null"
      [attr.data-size]="size() ?? null"
      [attr.data-radius]="radius() ?? null"
      [attr.data-label-placement]="labelPlacement() ?? 'outside'"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-readonly]="readOnly() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="view().error ? 'true' : null"
      data-multiple="true"
      [attr.data-has-value]="view().hasValue ? 'true' : null"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label class="autocomplete-label" [for]="id + '-input'">{{ label() }}</label>
      }
      <div class="autocomplete-main-wrapper">
        <div class="autocomplete-input-wrapper" [style]="'anchor-name: --' + id">
          @if (label() && labelPlacement() === 'inside') {
            <label class="autocomplete-label" [for]="id + '-input'">{{ label() }}</label>
          }
          <div class="autocomplete-control-row">
            <div class="autocomplete-inner-wrapper">
              <span class="autocomplete-start"><ng-content select="[startContent]" /></span>
              <div
                class="autocomplete-tags"
                role="group"
                [attr.aria-label]="view().accessibleName + ' selected values'"
                [hidden]="!view().selectedItems.length"
              >
                @for (item of view().selectedItems; track item.value) {
                  <span class="autocomplete-tag">
                    <span>{{ item.label }}</span>
                    <button
                      type="button"
                      [attr.data-remove-key]="item.value"
                      [attr.aria-label]="'Remove ' + item.label"
                      [disabled]="!view().editable || isItemDisabled(item.value)"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path [attr.d]="xIcon" />
                      </svg>
                    </button>
                  </span>
                }
              </div>
              <input
                #inputEl
                [id]="id + '-input'"
                class="autocomplete-input"
                type="text"
                [value]="view().inputValue"
                [placeholder]="placeholder() ?? ''"
                [disabled]="disabled() ?? false"
                [readOnly]="readOnly() ?? false"
                autocomplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-haspopup="listbox"
                [attr.aria-label]="view().accessibleName"
                [attr.aria-describedby]="view().described ?? null"
                [attr.aria-controls]="id + '-listbox'"
                [attr.aria-expanded]="view().isOpen ? 'true' : 'false'"
                [attr.aria-invalid]="view().error ? 'true' : 'false'"
              />
              <span class="autocomplete-end"><ng-content select="[endContent]" /></span>
            </div>
            <span class="autocomplete-clear" [hidden]="!clearable() || !view().editable">
              <button
                type="button"
                class="autocomplete-clear-btn"
                data-autocomplete-action="clear"
                aria-label="Clear selection"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path [attr.d]="xIcon" />
                </svg>
              </button>
            </span>
            <button
              type="button"
              class="autocomplete-icon"
              data-autocomplete-action="toggle"
              aria-label="Show suggestions"
              aria-haspopup="listbox"
              [attr.aria-controls]="id + '-listbox'"
              [attr.aria-expanded]="view().isOpen ? 'true' : 'false'"
              [disabled]="disabled() ?? false"
              [hidden]="readOnly() ?? false"
            >
              <span aria-hidden="true">⌄</span>
            </button>
          </div>
        </div>
        <div
          #popupEl
          class="autocomplete-listbox"
          popover="auto"
          [style]="'position-anchor: --' + id + '; max-height: min(' + view().maxListboxHeight + 'px, 50dvb); --autocomplete-item-height: ' + view().itemHeight + 'px'"
          [attr.data-virtualized]="view().virtualized ? '' : null"
        >
          <div
            #listboxEl
            [id]="id + '-listbox'"
            class="autocomplete-items"
            role="listbox"
            [attr.aria-label]="view().accessibleName"
            [style.padding-block-start.px]="view().window.before"
            [style.padding-block-end.px]="view().window.after"
          >
            @for (group of view().groups; track group.section ?? '') {
              <div [attr.role]="group.section ? 'group' : null" [attr.aria-label]="group.section ?? null">
                @for (row of group.rows; track row.key) {
                  @if (row.heading) {
                    <div class="autocomplete-section-title" aria-hidden="true">{{ row.heading }}</div>
                  } @else if (row.item) {
                    <div
                      [id]="optionId(row.item.value)"
                      class="autocomplete-item"
                      role="option"
                      [attr.data-option-key]="row.item.value"
                      [attr.aria-label]="row.item.label"
                      [attr.aria-selected]="isItemSelected(row.item.value) ? 'true' : 'false'"
                      [attr.aria-disabled]="isItemDisabled(row.item.value) ? 'true' : 'false'"
                      [attr.aria-posinset]="row.position ?? null"
                      [attr.aria-setsize]="view().window.total"
                      [attr.data-active]="view().activeKey === row.item.value ? 'true' : null"
                      [attr.data-selected]="isItemSelected(row.item.value) ? 'true' : null"
                      [attr.data-disabled]="isItemDisabled(row.item.value) ? 'true' : null"
                    ><span class="autocomplete-item-content">{{ row.item.label }}@if (row.item.description) {<span class="autocomplete-item-description">{{ row.item.description }}</span>}</span></div>
                  }
                }
              </div>
            }
          </div>
          <div class="autocomplete-empty" aria-hidden="true" [hidden]="!loading() && !!view().window.total">{{ view().status }}</div>
        </div>
        <div class="autocomplete-helper">
          @if (description()) {
            <span [id]="id + '-description'" class="autocomplete-description">{{ description() }}</span>
          }
          <span [id]="id + '-error'" class="autocomplete-error" aria-live="polite" [hidden]="!view().error">{{ view().error }}</span>
        </div>
      </div>
      <span #valuesEl class="autocomplete-values" hidden></span>
      <span class="autocomplete-announcement" role="status">{{ view().isOpen ? view().status : '' }}</span>
    </div>
  `,
})
export class UmMultiAutocomplete {
  readonly items = input<readonly AutocompleteItem[]>([])
  readonly value = input<readonly string[] | undefined>(undefined)
  readonly defaultValue = input<readonly string[] | undefined>(undefined)
  readonly inputValue = input<string | undefined>(undefined)
  readonly defaultInputValue = input<string | undefined>(undefined)
  readonly open = input<boolean | undefined>(undefined)
  readonly defaultOpen = input<boolean | undefined>(undefined)
  readonly disabledKeys = input<readonly string[] | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(undefined)
  readonly readOnly = input<boolean | undefined>(undefined)
  readonly required = input<boolean | undefined>(undefined)
  readonly allowsCustomValue = input<boolean | undefined>(undefined)
  readonly locale = input<string | undefined>(undefined)
  readonly filter = input<false | ((text: string, query: string) => boolean) | undefined>(undefined)
  readonly loading = input<boolean | undefined>(undefined)
  readonly menuTrigger = input<'focus' | 'input' | 'manual' | undefined>(undefined)
  readonly virtualized = input<boolean | undefined>(undefined)
  readonly itemHeight = input<number | undefined>(undefined)
  readonly maxListboxHeight = input<number | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly placeholder = input<string | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly validationBehavior = input<ValidationBehavior | undefined>(undefined)
  readonly emptyContent = input<string | undefined>(undefined)
  readonly loadingContent = input<string | undefined>(undefined)
  readonly variant = input<InputVariant | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly labelPlacement = input<LabelPlacement | undefined>('outside')
  readonly clearable = input<boolean | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)

  readonly selectionChange = output<string[]>()
  readonly inputChange = output<string>()
  readonly openChange = output<boolean>()

  protected readonly cls = cls
  protected readonly xIcon = xIcon
  protected readonly id = `um-multi-autocomplete-${++nextMultiAutocompleteId}`

  private readonly rootEl = viewChild<ElementRef<HTMLElement>>('rootEl')
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl')
  private readonly popupEl = viewChild<ElementRef<HTMLElement>>('popupEl')
  private readonly listboxEl = viewChild<ElementRef<HTMLElement>>('listboxEl')
  private readonly valuesEl = viewChild<ElementRef<HTMLElement>>('valuesEl')

  private readonly version = signal(0)
  private state: AutocompleteState | undefined
  private controller: AutocompleteController | undefined

  private readonly options = computed<AutocompleteOptions>(() => ({
    items: this.items(),
    selectionMode: 'multiple',
    selectedKeys: this.value(),
    defaultSelectedKeys: this.defaultValue(),
    inputValue: this.inputValue(),
    defaultInputValue: this.defaultInputValue(),
    open: this.open(),
    defaultOpen: this.defaultOpen(),
    disabledKeys: this.disabledKeys(),
    disabled: this.disabled(),
    readOnly: this.readOnly(),
    required: this.required(),
    allowsCustomValue: this.allowsCustomValue(),
    locale: this.locale(),
    filter: this.filter(),
    loading: this.loading(),
    menuTrigger: this.menuTrigger(),
    virtualized: this.virtualized(),
    itemHeight: this.itemHeight(),
    maxListboxHeight: this.maxListboxHeight(),
    name: this.name(),
    label: this.ariaLabel() || this.label() || 'Suggestions',
    errorMessage: this.errorMessage(),
    validationBehavior: this.validationBehavior(),
    onSelectionChange: (keys) => this.selectionChange.emit(keys),
    onInputChange: (value) => this.inputChange.emit(value),
    onOpenChange: (open) => this.openChange.emit(open),
  }))

  protected readonly view = computed(() => {
    this.version()
    const opts = this.options()
    if (!this.state) this.state = new AutocompleteState(opts)
    else this.state.sync(opts)
    const state = this.state
    const error =
      this.controller?.error ??
      (this.errorMessage() || (this.validationBehavior() === 'aria' ? state.validationMessage : ''))
    const described =
      [this.description() && `${this.id}-description`, error && `${this.id}-error`].filter(Boolean).join(' ') || undefined
    const window = state.window(this.controller?.scrollTop ?? 0)
    const grouped = new Map<string | undefined, AutocompleteRow[]>()
    for (const row of window.rows) {
      let rows = grouped.get(row.section)
      if (!rows) {
        rows = []
        grouped.set(row.section, rows)
      }
      rows.push(row)
    }
    const groups: OptionGroup[] = [...grouped.entries()].map(([section, rows]) => ({ section, rows }))
    const status = this.loading()
      ? this.loadingContent() || 'Loading suggestions…'
      : !window.total
        ? this.emptyContent() || 'No results found'
        : `${window.total} suggestion${window.total === 1 ? '' : 's'} available.`
    return {
      accessibleName: opts.label || 'Suggestions',
      error,
      described,
      window,
      groups,
      status,
      isOpen: state.isOpen,
      inputValue: state.inputValue,
      selectedKeys: new Set(state.selectedKeys),
      selectedItems: state.selectedItems,
      activeKey: state.activeKey,
      editable: state.editable,
      hasValue: Boolean(state.inputValue || state.selectedKeys.length),
      virtualized: state.virtualized,
      itemHeight: state.itemHeight,
      maxListboxHeight: state.maxListboxHeight,
    }
  })

  constructor() {
    const destroyRef = inject(DestroyRef)

    afterNextRender(() => {
      this.view()
      const root = this.rootEl()?.nativeElement
      const input = this.inputEl()?.nativeElement
      const popup = this.popupEl()?.nativeElement
      const listbox = this.listboxEl()?.nativeElement
      const values = this.valuesEl()?.nativeElement
      if (!root || !input || !popup || !listbox || !values || !this.state) return
      const abort = new AbortController()
      const controller = new AutocompleteController(
        this.state,
        { root, input, popup, listbox, values },
        () => this.version.update((v) => v + 1),
      )
      this.controller = controller
      controller.connect(abort.signal)
      controller.paint()
      if (this.validationBehavior() === undefined && controller.validationBehavior === 'aria') {
        this.version.update((v) => v + 1)
      }
      destroyRef.onDestroy(() => {
        abort.abort()
        this.controller = undefined
      })
    })

    afterRenderEffect(() => {
      this.view()
      untracked(() => this.controller?.paint())
    })
  }

  protected optionId(value: string): string {
    return `${this.id}-option-${encodeURIComponent(value)}`
  }

  protected isItemSelected(value: string): boolean {
    return this.view().selectedKeys.has(value)
  }

  protected isItemDisabled(value: string): boolean {
    return Boolean(this.state?.isDisabled(value))
  }
}
