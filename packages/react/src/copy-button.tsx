import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cls, CopyController } from '@umstack/core'
import type { CopyButtonOptions, CopyState } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/copy-button'
export interface CopyButtonProps extends CopyButtonOptions {
  className?: string
}

export function CopyButton(p: CopyButtonProps) {
  const id = useId()
  const current = useRef(p)
  current.current = p
  const controller = useRef<CopyController | undefined>(undefined)
  const [state, setState] = useState<CopyState>('idle')
  useLayoutEffect(() => {
    const c = new CopyController({
      text: () => current.current.text,
      disabled: () => !!current.current.disabled,
      resetDelay: () => current.current.resetDelay ?? 2000,
      onStateChange: setState,
      onCopy: (text) => current.current.onCopy?.(text),
      onCopyError: (error, text) => current.current.onCopyError?.(error, text),
    })
    controller.current = c
    return () => {
      c.dispose()
      controller.current = undefined
    }
  }, [])
  useLayoutEffect(() => {
    controller.current?.sync()
  })
  const status = state
  const copy = () => controller.current?.copy()
  const feedback =
    status === 'pending'
      ? (p.pendingLabel ?? 'Copying…')
      : status === 'copied'
        ? (p.copiedLabel ?? 'Copied')
        : status === 'error'
          ? (p.errorLabel ?? 'Copy failed')
          : ''
  return (
    <span className="copy-button-group">
      <button
        type="button"
        className={cls('btn', 'copy-button', p.className)}
        title={p.title}
        disabled={p.disabled || !p.text || status === 'pending'}
        aria-busy={status === 'pending' || undefined}
        aria-label={p.iconOnly ? feedback || p.label || 'Copy' : undefined}
        aria-describedby={id}
        data-state={status}
        data-variant={p.variant ?? 'bordered'}
        data-color={p.color ?? 'default'}
        data-size={p.size ?? 'sm'}
        data-radius={p.radius}
        data-icon-only={p.iconOnly ? '' : undefined}
        data-disable-animation={p.disableAnimation ? '' : undefined}
        onClick={copy}
      >
        <span className="copy-button-icons" aria-hidden="true">
          <svg
            className="copy-button-icon copy-button-copy-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <svg
            className="copy-button-icon copy-button-check-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
          <svg
            className="copy-button-icon copy-button-error-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v5m0 3v.01" />
          </svg>
          <span className="copy-button-icon copy-button-pending-icon btn-spinner" />
        </span>
        {!p.iconOnly && (
          <span className="copy-button-label">
            {feedback || p.label || 'Copy'}
          </span>
        )}
      </button>
      <span
        id={id}
        className="copy-button-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {feedback}
      </span>
    </span>
  )
}
