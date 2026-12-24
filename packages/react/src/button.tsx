import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
import { cls, triggerRipple } from '@umstack/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'
import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEventHandler,
  type MouseEvent,
  type MouseEventHandler,
  type PointerEvent,
  type PointerEventHandler,
  type ReactNode,
  type Ref,
} from 'react'

interface ButtonGroupContextValue {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
}

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)

type NativeButtonAttributes = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'color' | 'type' | 'children' | 'onClick' | 'onPointerDown' | 'onKeyDown'
>

type NativeAnchorAttributes = Pick<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'target' | 'rel' | 'download' | 'hrefLang' | 'referrerPolicy'
>

export interface ButtonProps extends NativeButtonAttributes, NativeAnchorAttributes {
  [key: `data-${string}`]: string | number | boolean | undefined
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  href?: string
  disableAnimation?: boolean
  disableRipple?: boolean
  spinner?: ReactNode
  spinnerPlacement?: 'start' | 'end'
  startContent?: ReactNode
  endContent?: ReactNode
  type?: 'button' | 'submit' | 'reset'
  name?: string
  value?: string
  form?: string
  title?: string
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLButtonElement> | Ref<HTMLAnchorElement> | Ref<HTMLElement>
  onClick?: MouseEventHandler<HTMLElement>
  onPointerDown?: PointerEventHandler<HTMLElement>
  onKeyDown?: KeyboardEventHandler<HTMLElement>
}

export function Button({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-busy': ariaBusy,
  'aria-disabled': ariaDisabled,
  variant,
  color,
  size,
  radius,
  disabled,
  loading = false,
  fullWidth = false,
  iconOnly = false,
  href,
  disableAnimation = false,
  disableRipple = false,
  spinner,
  spinnerPlacement = 'start',
  startContent,
  endContent,
  type = 'button',
  name,
  value,
  form,
  formAction,
  formEncType,
  formMethod,
  formNoValidate,
  formTarget,
  popoverTarget,
  popoverTargetAction,
  target,
  rel,
  download,
  hrefLang,
  referrerPolicy,
  title,
  role,
  tabIndex,
  className,
  children,
  ref,
  onClick,
  onPointerDown,
  onKeyDown,
  ...rest
}: ButtonProps) {
  const group = useContext(ButtonGroupContext)

  const resolvedVariant = variant ?? group?.variant ?? 'solid'
  const resolvedColor = color ?? group?.color ?? 'default'
  const resolvedSize = size ?? group?.size ?? 'md'
  const resolvedRadius = radius ?? group?.radius
  const isDisabled = Boolean(disabled || group?.disabled)
  const isInactive = isDisabled || loading

  const spinnerNode = loading
    ? (spinner ?? <span className="btn-spinner" aria-hidden="true" />)
    : null

  const content = (
    <>
      {spinnerNode && spinnerPlacement === 'start' ? spinnerNode : startContent}
      {children}
      {spinnerNode && spinnerPlacement === 'end' ? spinnerNode : endContent}
    </>
  )

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    onPointerDown?.(event)
    if (event.button !== 0) return
    if (isInactive || disableRipple || disableAnimation) return
    triggerRipple(event.currentTarget, event)
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isInactive) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  const sharedProps = {
    ...rest,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-busy': loading ? true : ariaBusy,
    className: cls('btn', className),
    title,
    'data-variant': resolvedVariant,
    'data-color': resolvedColor,
    'data-size': resolvedSize,
    'data-radius': resolvedRadius,
    'data-full-width': fullWidth ? '' : undefined,
    'data-icon-only': iconOnly ? '' : undefined,
    'data-disable-animation': disableAnimation ? '' : undefined,
    'data-loading': loading ? 'true' : undefined,
    'data-disabled': isInactive ? 'true' : undefined,
    onPointerDown: handlePointerDown,
    onKeyDown,
    onClick: handleClick,
  }

  if (href !== undefined) {
    return (
      <a
        {...(sharedProps as AnchorHTMLAttributes<HTMLAnchorElement>)}
        ref={ref as Ref<HTMLAnchorElement>}
        href={isInactive ? undefined : href}
        role={isInactive ? 'link' : role}
        aria-disabled={isInactive ? true : ariaDisabled}
        tabIndex={isInactive ? -1 : tabIndex}
        target={target}
        rel={rel}
        download={download}
        hrefLang={hrefLang}
        referrerPolicy={referrerPolicy}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      {...(sharedProps as ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      name={name}
      value={value}
      form={form}
      formAction={formAction}
      formEncType={formEncType}
      formMethod={formMethod}
      formNoValidate={formNoValidate}
      formTarget={formTarget}
      popoverTarget={popoverTarget}
      popoverTargetAction={popoverTargetAction}
      role={role}
      tabIndex={tabIndex}
      aria-disabled={ariaDisabled}
      disabled={isInactive}
    >
      {content}
    </button>
  )
}

export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  [key: `data-${string}`]: string | number | boolean | undefined
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  fullWidth?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement> | Ref<HTMLElement>
}

export function ButtonGroup({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  variant,
  color,
  size,
  radius,
  disabled = false,
  fullWidth = false,
  className,
  children,
  ref,
  ...rest
}: ButtonGroupProps) {
  return (
    <ButtonGroupContext value={{ variant, color, size, radius, disabled }}>
      <div
        {...rest}
        ref={ref as Ref<HTMLDivElement>}
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-disabled={disabled || undefined}
        className={cls('btn-group', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-full-width={fullWidth ? '' : undefined}
      >
        {children}
      </div>
    </ButtonGroupContext>
  )
}
