import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, CollectionState } from '@umstack/core'
import type { AccordionVariant, SelectionMode } from '@umstack/core'
import '@umstack/core/css/accordion'

export interface AccordionSetup {
  variant?: AccordionVariant
  selectionMode?: SelectionMode
  showDivider?: boolean
  compact?: boolean
  disableAnimation?: boolean
  selectedKeys?: Iterable<string>
  defaultSelectedKeys?: Iterable<string>
  disabledKeys?: Iterable<string>
  disallowEmptySelection?: boolean
  onSelectionChange?: (keys: string[]) => void
}

export interface AccordionProps extends AccordionSetup {
  class?: string
  children?: RemixNode
}

interface AccordionEntry {
  key: () => string
  disabled: () => boolean
  sync: () => void
  notify: (open: boolean) => void
  isOpen: () => boolean
  close: (notify: boolean) => void
}

class AccordionContext extends EventTarget {
  props: AccordionProps = {}
  items = new Set<AccordionEntry>()
  private selection = new CollectionState()
  private ownsSelection = false
  private disabledKeys = new Set<string>()
  private closingSiblings = false

  get managesSelection() { return this.ownsSelection || this.props.selectedKeys !== undefined }
  isDisabled(item: AccordionEntry) { return item.disabled() || this.disabledKeys.has(item.key()) }
  isSelected(item: AccordionEntry) { return this.selection.selectedKeys.includes(item.key()) }

  configure() {
    if (this.props.defaultSelectedKeys !== undefined) this.ownsSelection = true
    this.disabledKeys = new Set(this.props.disabledKeys)
    this.selection.update({
      selectionMode: this.props.selectionMode ?? 'multiple',
      selectedKeys: this.props.selectedKeys,
      defaultSelectedKeys: this.props.defaultSelectedKeys,
      disabledKeys: this.disabledKeys,
      disallowEmptySelection: this.props.disallowEmptySelection,
    }, [...this.items].map(item => ({ key: item.key(), textValue: '', disabled: item.disabled() })))
    if (this.props.selectedKeys !== undefined) {
      const accepted = this.selection.selectedKeys
      for (const item of this.items) this.selection.setSelected(item.key(), false)
      for (const key of accepted) this.selection.setSelected(key, true)
      this.ownsSelection = true
    }
  }

  request(item: AccordionEntry, open: boolean) {
    this.configure()
    const before = new Set(this.selection.selectedKeys)
    if (before.has(item.key()) === open) return
    const next = this.selection.toggle(item.key())
    for (const entry of this.items) entry.sync()
    if (!next) return
    const requested = new Set(next)
    for (const entry of this.items) {
      if (before.has(entry.key()) !== requested.has(entry.key())) entry.notify(requested.has(entry.key()))
    }
    this.props.onSelectionChange?.(next)
  }

  canClose(item: AccordionEntry) {
    return !this.props.disallowEmptySelection || [...this.items].some(other => other !== item && other.isOpen())
  }

  changed() {
    if (this.closingSiblings) return
    this.props.onSelectionChange?.([...this.items].filter(item => item.isOpen()).map(item => item.key()))
  }

  opened(item: AccordionEntry, notify = true) {
    if (this.props.selectionMode !== 'single') return
    this.closingSiblings = true
    try {
      for (const other of this.items) if (other !== item && other.isOpen()) other.close(notify)
    } finally { this.closingSiblings = false }
  }
}

export function Accordion(handle: Handle<AccordionProps & { setup?: AccordionSetup }, AccordionContext>) {
  const setup = handle.props.setup ?? {}

  const context = new AccordionContext()
  handle.context.set(context)
  let selectionMode: SelectionMode | undefined
  let initialized = false

  return () => {
    const props = handle.props

    context.props = { ...setup, ...props }
    // Materialize iterable props once; generators must survive repeated selection reads.
    for (const key of ['selectedKeys', 'defaultSelectedKeys', 'disabledKeys'] as const) {
      const keys = context.props[key]
      if (keys !== undefined) context.props[key] = [...keys]
    }
    const { variant, showDivider, compact, disableAnimation, class: className, children } = context.props
    const normalize = !initialized || selectionMode !== context.props.selectionMode
    initialized = true
    selectionMode = context.props.selectionMode
    handle.queueTask(() => {
      context.configure()
      if (!context.managesSelection && normalize && context.props.selectionMode === 'single') {
        const first = [...context.items].find(item => item.isOpen())
        if (first) context.opened(first, false)
      }
      context.dispatchEvent(new Event('change'))
    })
    return (
      <div
        class={cls('accordion', className)}
        data-variant={variant}
        data-show-divider={showDivider ? 'true' : undefined}
        data-compact={compact ? 'true' : undefined}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        mix={[on<HTMLElement, 'keydown'>('keydown', event => {
          const trigger = (event.target as Element).closest<HTMLElement>('.accordion-trigger')
          const root = event.currentTarget
          if (!trigger || trigger.closest('.accordion') !== root || event.target !== trigger) return
          const triggers = Array.from(root.querySelectorAll<HTMLElement>('.accordion-trigger'))
            .filter(item => item.closest('.accordion') === root && item.getAttribute('aria-disabled') !== 'true')
          const index = triggers.indexOf(trigger)
          if (index < 0) return
          let next: number | undefined
          if (event.key === 'ArrowDown') next = (index + 1) % triggers.length
          else if (event.key === 'ArrowUp') next = (index + triggers.length - 1) % triggers.length
          else if (event.key === 'Home') next = 0
          else if (event.key === 'End') next = triggers.length - 1
          const target = next === undefined ? undefined : triggers[next]
          if (!target) return
          event.preventDefault()
          target.focus()
        })]}
      >
        {children}
      </div>
    )
  }
}

export interface AccordionItemSetup {
  compact?: boolean
  disableAnimation?: boolean
}

export interface AccordionItemProps extends AccordionItemSetup {
  itemKey?: string
  title: RemixNode
  subtitle?: RemixNode
  disabled?: boolean
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  class?: string
  children?: RemixNode
}

export function AccordionItem(handle: Handle<AccordionItemProps & { setup?: AccordionItemSetup }>) {
  const setup = handle.props.setup ?? {}

  const context = handle.context.get(Accordion)
  let current: AccordionItemProps
  let opened = false
  let initialized = false
  let element: HTMLDetailsElement | undefined
  const key = () => current?.itemKey ?? handle.id
  const disabled = () => Boolean(current?.disabled)
  const isDisabled = () => context?.isDisabled(entry) ?? disabled()
  const isOpen = (): boolean => context?.managesSelection ? context.isSelected(entry) : current?.open ?? opened
  const syncElement = () => {
    if (!element) return
    element.open = isOpen()
    element.querySelector(':scope > summary')?.setAttribute('aria-expanded', String(isOpen()))
  }
  const setOpen = (next: boolean, notify = true) => {
    if (next === isOpen() || !next && notify && context && !context.canClose(entry)) return
    if (context?.managesSelection) { context.request(entry, next); return }
    if (current.open === undefined) opened = next
    syncElement()
    if (next && current.open === undefined) context?.opened(entry, notify)
    if (notify) current.onOpenChange?.(next)
    if (notify) context?.changed()
    handle.update()
  }
  const entry: AccordionEntry = { key, disabled, isOpen, close: notify => setOpen(false, notify),
    sync: () => { syncElement(); handle.update() },
    notify: open => current.onOpenChange?.(open),
  }
  context?.items.add(entry)
  context?.addEventListener('change', () => handle.update(), { signal: handle.signal })
  handle.signal.addEventListener('abort', () => { context?.items.delete(entry); element = undefined }, { once: true })
  const toggle = () => { if (!isDisabled()) setOpen(!isOpen()) }

  return () => {
    const props = handle.props

    const wasOpen = isOpen()
    const wasInitialized = initialized
    current = { ...setup, ...props }
    if (!initialized) { initialized = true; opened = Boolean(current.defaultOpen) }
    const compact = current.compact ?? context?.props.compact
    const disableAnimation = current.disableAnimation ?? context?.props.disableAnimation
    const {
      title,
      subtitle,
      class: className,
      children,
    } = current
    const disabled = isDisabled()
    const contentId = `${handle.id}-content`
    handle.queueTask(() => {
      if (!context?.managesSelection && wasInitialized && !wasOpen && isOpen()) context?.opened(entry, false)
      if (element) element.open = isOpen()
    })
    return (
      <details
        class={cls('accordion-item', className)}
        data-key={key()}
        data-disabled={disabled ? 'true' : undefined}
        data-compact={compact ? 'true' : undefined}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        open={isOpen()}
        mix={[ref((node: HTMLDetailsElement, signal) => {
          element = node
          node.addEventListener('toggle', () => {
            if (node.open === isOpen()) return
            if (isDisabled()) { node.open = isOpen(); return }
            setOpen(node.open)
          }, { signal })
        })]}
      >
        <summary class="accordion-trigger" aria-expanded={isOpen()} aria-controls={contentId}
          aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : 0}
          mix={[
            on('click', event => {
              const interactive = (event.target as Element).closest('a, button, input, select, textarea')
              if (interactive) return
              event.preventDefault()
              toggle()
            }),
            on('keydown', event => {
              if (event.target !== event.currentTarget || event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              toggle()
            }),
          ]}>
          <h2 class="accordion-heading">
            <span class="accordion-title-wrapper">
              <span class="accordion-title">{title}</span>
              {subtitle && <span class="accordion-subtitle">{subtitle}</span>}
            </span>
          </h2>
          <span class="accordion-trigger-icon" aria-hidden="true">
            <svg
              aria-hidden="true"
              fill="none"
              height="1em"
              viewBox="0 0 24 24"
              width="1em"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
            >
              <path d="M15.5 19l-7-7 7-7" />
            </svg>
          </span>
        </summary>
        <div class="accordion-content" id={contentId}>{children}</div>
      </details>
    )
  }
}
