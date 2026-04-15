import '@umstack/core/css/accordion'
import { cls } from '@umstack/core'
import type { AccordionVariant, SelectionMode } from '@umstack/core'
import { createContext, useContext, useCallback, useRef, useEffect, type ReactNode, type Ref } from 'react'

interface AccordionContextValue {
  compact?: boolean
  disableAnimation?: boolean
  selectionMode?: SelectionMode
  toggleItem: (key: string, open: boolean) => void
}

const AccordionContext = createContext<AccordionContextValue | null>(null)

export interface AccordionProps {
  variant?: AccordionVariant
  selectionMode?: SelectionMode
  showDivider?: boolean
  compact?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Accordion({
  variant,
  selectionMode,
  showDivider,
  compact,
  disableAnimation,
  className,
  children,
  ref,
}: AccordionProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  const toggleItem = useCallback(
    (key: string, open: boolean) => {
      if (selectionMode === 'single' && open && rootRef.current) {
        const items = rootRef.current.querySelectorAll<HTMLDetailsElement>('.accordion-item')
        items.forEach((item) => {
          if (item.dataset.key !== key && item.open) {
            item.open = false
          }
        })
      }
    },
    [selectionMode],
  )

  return (
    <AccordionContext.Provider value={{ compact, disableAnimation, selectionMode, toggleItem }}>
      <div
        ref={(el) => {
          (rootRef as any).current = el
          if (typeof ref === 'function') ref(el)
          else if (ref) (ref as any).current = el
        }}
        className={cls('accordion', className)}
        data-variant={variant}
        data-show-divider={showDivider ? 'true' : undefined}
        data-compact={compact ? 'true' : undefined}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps {
  itemKey?: string
  title: ReactNode
  subtitle?: ReactNode
  disabled?: boolean
  defaultOpen?: boolean
  className?: string
  children?: ReactNode
}

export function AccordionItem({
  itemKey,
  title,
  subtitle,
  disabled,
  defaultOpen,
  className,
  children,
}: AccordionItemProps) {
  const ctx = useContext(AccordionContext)
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const key = itemKey || `accordion-item-${Math.random().toString(36).slice(2)}`

  useEffect(() => {
    const el = detailsRef.current
    if (!el) return

    const handleToggle = () => {
      ctx?.toggleItem(key, el.open)
    }
    el.addEventListener('toggle', handleToggle)
    return () => el.removeEventListener('toggle', handleToggle)
  }, [ctx, key])

  return (
    <details
      ref={detailsRef}
      className={cls('accordion-item', className)}
      data-key={key}
      data-disabled={disabled ? 'true' : undefined}
      data-compact={ctx?.compact ? 'true' : undefined}
      {...(ctx?.disableAnimation ? { 'data-disable-animation': '' } : {})}
      open={defaultOpen || undefined}
    >
      <summary className="accordion-trigger">
        <h2 className="accordion-heading">
          <span className="accordion-title-wrapper">
            <span className="accordion-title">{title}</span>
            {subtitle && <span className="accordion-subtitle">{subtitle}</span>}
          </span>
        </h2>
        <span className="accordion-trigger-icon" aria-hidden="true">
          <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            viewBox="0 0 24 24"
            width="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          >
            <path d="M15.5 19l-7-7 7-7" />
          </svg>
        </span>
      </summary>
      <div className="accordion-content">{children}</div>
    </details>
  )
}
