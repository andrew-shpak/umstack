import { children, createSignal, omit, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { xIcon } from '@umstack/core'
import type { BannerOptions } from '@umstack/core'
import '@umstack/core/css/banner'

function hasResolvedContent(value: unknown): boolean {
  if (value == null || value === false || value === '') return false
  if (Array.isArray(value)) return value.length > 0
  return true
}

export interface BannerProps extends BannerOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'color' | 'children'> {
  actions?: JSX.Element
  children?: JSX.Element
}

export function Banner(props: BannerProps) {
  const rest = omit(props, 'label', 'color', 'dismissible', 'closeLabel', 'onDismiss', 'actions', 'aria-label', 'class', 'children')
  const [dismissed, setDismissed] = createSignal(false)
  const actions = children(() => props.actions)
  const dismiss = () => {
    if (untrack(dismissed)) return
    setDismissed(true)
    props.onDismiss?.()
  }

  return (
    <Show when={!dismissed()}>
      <div
        {...rest}
        class={['banner', props.class]}
        role="region"
        aria-label={props.label ?? props['aria-label'] ?? 'Announcement'}
        data-color={props.color}
        data-dismissible={props.dismissible ? '' : undefined}
      >
        <div class="banner-content">{props.children}</div>
        <Show when={hasResolvedContent(actions())}>
          <div class="banner-actions">{actions()}</div>
        </Show>
        <Show when={props.dismissible}>
          <button
            type="button"
            class="banner-close"
            aria-label={props.closeLabel ?? 'Dismiss'}
            onClick={dismiss}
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
        </Show>
      </div>
    </Show>
  )
}
