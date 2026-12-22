import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { aspectRatioStyle, cls, gridStyle, stackStyle } from '@umstack/core'
import type { AspectRatioOptions, ContainerOptions, GridOptions, StackOptions } from '@umstack/core'
import '@umstack/core/css/layout'

export interface StackProps extends StackOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function Stack(handle: Handle<StackProps>) {
  return () => {
    const props = handle.props
    return (
      <div
        class={cls('layout-stack', props.class)}
        data-direction={props.direction}
        data-align={props.align}
        data-justify={props.justify}
        data-wrap={props.wrap ? '' : undefined}
        style={stackStyle(props)}
        mix={props.mix}
      >
        {props.children}
      </div>
    )
  }
}

export interface GridProps extends GridOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function Grid(handle: Handle<GridProps>) {
  return () => {
    const props = handle.props
    const style = gridStyle(props)
    return (
      <div
        class={cls('layout-grid', props.class)}
        data-auto-fit={style['--grid-min'] !== undefined ? '' : undefined}
        style={style}
        mix={props.mix}
      >
        {props.children}
      </div>
    )
  }
}

export interface ContainerProps extends ContainerOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function Container(handle: Handle<ContainerProps>) {
  return () => {
    const props = handle.props
    return (
      <div
        class={cls('layout-container', props.class)}
        data-size={props.size}
        data-flush={props.flush ? '' : undefined}
        mix={props.mix}
      >
        {props.children}
      </div>
    )
  }
}

export interface AspectRatioProps extends AspectRatioOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function AspectRatio(handle: Handle<AspectRatioProps>) {
  return () => {
    const props = handle.props
    return (
      <div
        class={cls('aspect-ratio', props.class)}
        style={aspectRatioStyle(props)}
        mix={props.mix}
      >
        {props.children}
      </div>
    )
  }
}
