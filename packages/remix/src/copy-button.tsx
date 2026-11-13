import { on } from '@remix-run/component'
import type { Handle, MixValue } from '@remix-run/component'
import { cls, CopyController } from '@umstack/core'
import type { ButtonVariant, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/copy-button'

export interface CopyButtonSetup {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  iconOnly?: boolean
  disableAnimation?: boolean
  /** Milliseconds before success or error feedback returns to idle. Default: 2000. */
  resetDelay?: number
}

export interface CopyButtonProps {
  text: string
  label?: string
  pendingLabel?: string
  copiedLabel?: string
  errorLabel?: string
  disabled?: boolean
  title?: string
  class?: string
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
  mix?: MixValue<HTMLButtonElement>
}

export function CopyButton(handle: Handle<CopyButtonProps & { setup?: CopyButtonSetup }>) {
  const setup = handle.props.setup ?? {}

  let props: CopyButtonProps = { text: '' }
  const statusId = `${handle.id}-copy-status`
  const controller = new CopyController({
    text: () => props.text,
    disabled: () => !!props.disabled,
    resetDelay: () => setup.resetDelay ?? 2000,
    onStateChange: () => { void handle.update() },
    onCopy: (text) => props.onCopy?.(text),
    onCopyError: (error, text) => props.onCopyError?.(error, text),
  })
  handle.signal.addEventListener('abort', () => controller.dispose(), { once: true })
  const copy = on<HTMLButtonElement, 'click'>('click', (event) => {
    if (!event.defaultPrevented) controller.copy()
  })

  return () => {
    const next = handle.props

    props = next
    const state = controller.sync(false)
    const { label = 'Copy', pendingLabel = 'Copying…', copiedLabel = 'Copied', errorLabel = 'Copy failed', mix } = props
    const feedback = state === 'pending' ? pendingLabel : state === 'copied' ? copiedLabel : state === 'error' ? errorLabel : ''
    return (
      <span class="copy-button-group">
        <button
          type="button"
          class={cls('btn', 'copy-button', props.class)}
          title={props.title}
          disabled={props.disabled || !props.text || state === 'pending' || undefined}
          aria-busy={state === 'pending' || undefined}
          aria-label={setup.iconOnly ? (feedback || label) : undefined}
          aria-describedby={statusId}
          data-state={state}
          data-variant={setup.variant ?? 'bordered'}
          data-color={setup.color ?? 'default'}
          data-size={setup.size ?? 'sm'}
          data-radius={setup.radius}
          {...(setup.iconOnly ? { 'data-icon-only': '' } : {})}
          {...(setup.disableAnimation ? { 'data-disable-animation': '' } : {})}
          mix={[...(mix ? (Array.isArray(mix) ? mix : [mix]) : []), copy]}
        >
          <span class="copy-button-icons" aria-hidden="true">
            <svg class="copy-button-icon copy-button-copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <svg class="copy-button-icon copy-button-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6" /></svg>
            <svg class="copy-button-icon copy-button-error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v5m0 3v.01" /></svg>
            <span class="copy-button-icon copy-button-pending-icon btn-spinner" />
          </span>
          {!setup.iconOnly && <span class="copy-button-label">{feedback || label}</span>}
        </button>
        <span id={statusId} class="copy-button-status" role="status" aria-live="polite" aria-atomic="true">{feedback}</span>
      </span>
    )
  }
}
