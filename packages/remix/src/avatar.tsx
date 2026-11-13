import { ref } from '@remix-run/component'
import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { AvatarGroupController, AvatarImageController, avatarInitials, cls } from '@umstack/core'
import type { AvatarImageStatus, SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/avatar'

export interface AvatarSetup {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  bordered?: boolean
  disabled?: boolean
}

export interface AvatarProps extends AvatarSetup {
  src?: string
  alt?: string
  name?: string
  icon?: RemixNode
  fallback?: RemixNode
  focusable?: boolean
  decorative?: boolean
  disableAnimation?: boolean
  onLoad?: () => void
  onError?: () => void
  class?: string
  mix?: MixValue<HTMLSpanElement>
}

export function Avatar(handle: Handle<AvatarProps & { setup?: AvatarSetup }>) {
  const setup = handle.props.setup ?? {}

  let current: AvatarProps = {}
  let controller: AvatarImageController | undefined
  let status: AvatarImageStatus = 'empty'
  const update = () => controller?.update({ src: current.src,
    onStatusChange: next => { if (status !== next) { status = next; handle.update() } },
    onLoad: () => current.onLoad?.(), onError: () => current.onError?.(),
  })
  const imageBinding = ref((node: HTMLImageElement, signal: AbortSignal) => {
    controller = new AvatarImageController(node)
    controller.connect(signal)
    signal.addEventListener('abort', () => { controller = undefined }, { once: true })
    update()
  })
  return () => {
    const props = handle.props

    current = props
    const { color, size, radius, bordered, disabled } = { ...setup, ...props }
    const initials = avatarInitials(props.name ?? '')
    const decorative = props.decorative || props.alt === ''
    const fallback = props.fallback ?? (initials || props.icon || (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8a8 6 0 0 1 16 0Z" /></svg>
    ))
    handle.queueTask(update)
    return (
      <span class={cls('avatar', props.class)} data-color={color} data-size={size} data-radius={radius}
        {...(bordered ? { 'data-bordered': '' } : {})} data-disabled={disabled ? 'true' : undefined}
        {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
        data-image-state={status} role={decorative ? undefined : 'img'} aria-hidden={decorative ? 'true' : undefined}
        aria-label={decorative ? undefined : props.alt ?? (props.name?.trim() || 'Avatar')}
        tabIndex={props.focusable && !disabled && !decorative ? 0 : undefined} mix={props.mix}>
        <img class="avatar-img" src={props.src || undefined} alt="" aria-hidden="true" hidden={status !== 'loaded'} data-loaded={String(status === 'loaded')} mix={[imageBinding]} />
        <span class={props.fallback != null ? 'avatar-fallback' : initials ? 'avatar-name' : 'avatar-icon'} aria-hidden="true" hidden={status === 'loaded'}>{fallback}</span>
      </span>
    )
  }
}

export interface AvatarGroupSetup {
  max?: number
}

export interface AvatarGroupProps {
  max?: number
  total?: number
  grid?: boolean
  label?: string
  countLabel?: (count: number) => string
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function AvatarGroup(handle: Handle<AvatarGroupProps & { setup?: AvatarGroupSetup }>) {
  const setup = handle.props.setup ?? {}

  let current: AvatarGroupProps = {}
  let controller: AvatarGroupController | undefined
  const update = () => controller?.update({ max: current.max ?? setup.max, total: current.total, countLabel: current.countLabel })
  const binding = ref((node: HTMLDivElement, signal: AbortSignal) => {
    controller = new AvatarGroupController(node, node.querySelector<HTMLElement>(':scope > .avatar-count')!)
    controller.connect(signal)
    signal.addEventListener('abort', () => { controller = undefined }, { once: true })
    update()
  })
  return () => {
    const props = handle.props

    current = props
    handle.queueTask(update)
    return (
      <div class={cls('avatar-group', props.class)} role="group" aria-label={props.label ?? 'Avatars'} {...(props.grid ? { 'data-grid': '' } : {})}
        mix={[binding, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        {props.children}
        <span class="avatar avatar-count" role="img" hidden />
      </div>
    )
  }
}
