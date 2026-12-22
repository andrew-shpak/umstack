import { on } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { BannerOptions } from '@umstack/core'
import '@umstack/core/css/banner'

export interface BannerProps extends BannerOptions {
  actions?: RemixNode
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function Banner(handle: Handle<BannerProps>) {
  let dismissed = false
  const dismiss = on<HTMLButtonElement, 'click'>('click', () => {
    if (handle.signal.aborted || dismissed) return
    dismissed = true
    handle.props.onDismiss?.()
    void handle.update()
  })

  return () => {
    if (dismissed) return null
    const props = handle.props
    return (
      <div
        class={cls('banner', props.class)}
        role="region"
        aria-label={props.label ?? 'Announcement'}
        data-color={props.color}
        data-dismissible={props.dismissible ? '' : undefined}
        mix={props.mix}
      >
        <div class="banner-content">{props.children}</div>
        {props.actions != null && <div class="banner-actions">{props.actions}</div>}
        {props.dismissible && (
          <button
            type="button"
            class="banner-close"
            aria-label={props.closeLabel ?? 'Dismiss'}
            mix={dismiss}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d={xIcon} />
            </svg>
          </button>
        )}
      </div>
    )
  }
}
