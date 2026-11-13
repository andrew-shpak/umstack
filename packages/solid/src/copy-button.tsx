import {
  createUniqueId,
  createSignal,
  createEffect,
  onMount,
  onCleanup,
} from 'solid-js'
import type { JSX } from 'solid-js'
import { cls, CopyController } from '@umstack/core'
import type { CopyButtonOptions, CopyState } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/copy-button'
export interface CopyButtonProps extends CopyButtonOptions {
  class?: string
}

export function CopyButton(p: CopyButtonProps) {
  const id = createUniqueId()
  const [state, setState] = createSignal<CopyState>('idle')
  const controller = new CopyController({
    text: () => p.text,
    disabled: () => !!p.disabled,
    resetDelay: () => p.resetDelay ?? 2000,
    onStateChange: setState,
    onCopy: (text) => p.onCopy?.(text),
    onCopyError: (error, text) => p.onCopyError?.(error, text),
  })
  createEffect(() => {
    p.text
    p.disabled
    controller.sync()
  })
  onCleanup(() => controller.dispose())
  const copy = () => controller.copy()
  const feedback = () =>
    state() === 'pending'
      ? (p.pendingLabel ?? 'Copying…')
      : state() === 'copied'
        ? (p.copiedLabel ?? 'Copied')
        : state() === 'error'
          ? (p.errorLabel ?? 'Copy failed')
          : ''
  return (
    <span class="copy-button-group">
      <button
        type="button"
        class={cls('btn', 'copy-button', p.class)}
        title={p.title}
        disabled={p.disabled || !p.text || state() === 'pending'}
        aria-busy={state() === 'pending' || undefined}
        aria-label={p.iconOnly ? feedback() || p.label || 'Copy' : undefined}
        aria-describedby={id}
        data-state={state()}
        data-variant={p.variant ?? 'bordered'}
        data-color={p.color ?? 'default'}
        data-size={p.size ?? 'sm'}
        data-radius={p.radius}
        data-icon-only={p.iconOnly ? '' : undefined}
        data-disable-animation={p.disableAnimation ? '' : undefined}
        onClick={copy}
      >
        <span class="copy-button-icons" aria-hidden="true">
          <svg
            class="copy-button-icon copy-button-copy-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <svg
            class="copy-button-icon copy-button-check-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
          <svg
            class="copy-button-icon copy-button-error-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v5m0 3v.01" />
          </svg>
          <span class="copy-button-icon copy-button-pending-icon btn-spinner" />
        </span>
        {!p.iconOnly && (
          <span class="copy-button-label">
            {feedback() || p.label || 'Copy'}
          </span>
        )}
      </button>
      <span
        id={id}
        class="copy-button-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {feedback()}
      </span>
    </span>
  )
}
