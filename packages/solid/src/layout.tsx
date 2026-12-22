import { createMemo, omit } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { aspectRatioStyle, gridStyle, stackStyle } from '@umstack/core'
import type { AspectRatioOptions, ContainerOptions, GridOptions, StackOptions } from '@umstack/core'
import '@umstack/core/css/layout'

function mergeStyle(
  custom: Record<string, string | undefined>,
  userStyle: JSX.HTMLAttributes<HTMLDivElement>['style'],
): JSX.CSSProperties | string {
  if (typeof userStyle === 'string') {
    const vars = Object.entries(custom)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `${key}:${value}`)
      .join(';')
    return vars ? `${vars};${userStyle}` : userStyle
  }
  return userStyle && typeof userStyle === 'object' ? { ...custom, ...userStyle } : custom
}

export interface StackProps extends StackOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: JSX.Element
}

export function Stack(props: StackProps) {
  const rest = omit(props, 'direction', 'gap', 'align', 'justify', 'wrap', 'class', 'style', 'children')
  const style = createMemo(() => mergeStyle(stackStyle(props), props.style))
  return (
    <div
      {...rest}
      class={['layout-stack', props.class]}
      data-direction={props.direction}
      data-align={props.align}
      data-justify={props.justify}
      data-wrap={props.wrap ? '' : undefined}
      style={style()}
    >
      {props.children}
    </div>
  )
}

export interface GridProps extends GridOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: JSX.Element
}

export function Grid(props: GridProps) {
  const rest = omit(props, 'columns', 'minItemWidth', 'gap', 'class', 'style', 'children')
  const vars = createMemo(() => gridStyle(props))
  const style = createMemo(() => mergeStyle(vars(), props.style))
  return (
    <div
      {...rest}
      class={['layout-grid', props.class]}
      data-auto-fit={vars()['--grid-min'] !== undefined ? '' : undefined}
      style={style()}
    >
      {props.children}
    </div>
  )
}

export interface ContainerProps extends ContainerOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: JSX.Element
}

export function Container(props: ContainerProps) {
  const rest = omit(props, 'size', 'flush', 'class', 'children')
  return (
    <div
      {...rest}
      class={['layout-container', props.class]}
      data-size={props.size}
      data-flush={props.flush ? '' : undefined}
    >
      {props.children}
    </div>
  )
}

export interface AspectRatioProps extends AspectRatioOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: JSX.Element
}

export function AspectRatio(props: AspectRatioProps) {
  const rest = omit(props, 'ratio', 'class', 'style', 'children')
  const style = createMemo(() => mergeStyle(aspectRatioStyle(props), props.style))
  return (
    <div
      {...rest}
      class={['aspect-ratio', props.class]}
      style={style()}
    >
      {props.children}
    </div>
  )
}
