import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react'
import { aspectRatioStyle, cls, gridStyle, stackStyle } from '@umstack/core'
import type { AspectRatioOptions, ContainerOptions, GridOptions, StackOptions } from '@umstack/core'
import '@umstack/core/css/layout'

function mergeCustomProperties(
  vars: Record<string, string | undefined>,
  style?: CSSProperties,
): CSSProperties | undefined {
  let custom: Record<string, string> | undefined
  for (const [key, value] of Object.entries(vars)) {
    if (value !== undefined) {
      custom ??= {}
      custom[key] = value
    }
  }
  if (!custom) return style
  return { ...custom, ...style } as CSSProperties
}

export interface StackProps extends StackOptions, HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Stack({
  direction,
  gap,
  align,
  justify,
  wrap,
  className,
  style,
  children,
  ref,
  ...rest
}: StackProps) {
  return (
    <div
      ref={ref}
      {...rest}
      className={cls('layout-stack', className)}
      data-direction={direction}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? '' : undefined}
      style={mergeCustomProperties(stackStyle({ gap }), style)}
    >
      {children}
    </div>
  )
}

export interface GridProps extends GridOptions, HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Grid({
  columns,
  minItemWidth,
  gap,
  className,
  style,
  children,
  ref,
  ...rest
}: GridProps) {
  const vars = gridStyle({ columns, minItemWidth, gap })
  return (
    <div
      ref={ref}
      {...rest}
      className={cls('layout-grid', className)}
      data-auto-fit={vars['--grid-min'] !== undefined ? '' : undefined}
      style={mergeCustomProperties(vars, style)}
    >
      {children}
    </div>
  )
}

export interface ContainerProps extends ContainerOptions, HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Container({
  size,
  flush,
  className,
  children,
  ref,
  ...rest
}: ContainerProps) {
  return (
    <div
      ref={ref}
      {...rest}
      className={cls('layout-container', className)}
      data-size={size}
      data-flush={flush ? '' : undefined}
    >
      {children}
    </div>
  )
}

export interface AspectRatioProps extends AspectRatioOptions, HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function AspectRatio({
  ratio,
  className,
  style,
  children,
  ref,
  ...rest
}: AspectRatioProps) {
  return (
    <div
      ref={ref}
      {...rest}
      className={cls('aspect-ratio', className)}
      style={mergeCustomProperties(aspectRatioStyle({ ratio }), style)}
    >
      {children}
    </div>
  )
}
