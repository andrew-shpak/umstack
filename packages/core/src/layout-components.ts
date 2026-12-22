import { cssLength } from './layout.js'
import type { Orientation, SemanticColor, Size } from './types.js'

export type LayoutAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
export type LayoutJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
export type FloatingActionPlacement = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'

export interface StackOptions {
  /** Defaults to vertical. */
  direction?: Orientation
  /** Pixels or any CSS length. Defaults to 1rem. */
  gap?: number | string
  align?: LayoutAlign
  justify?: LayoutJustify
  wrap?: boolean
}
export interface GridOptions {
  /** Fixed column count. Ignored when minItemWidth is set. */
  columns?: number
  /** Fit as many columns as the container allows, each at least this wide. */
  minItemWidth?: number | string
  gap?: number | string
}
export interface ContainerOptions {
  /** Defaults to lg. */
  size?: ContainerSize
  /** Remove the inline padding. */
  flush?: boolean
}
export interface AspectRatioOptions {
  /** A number or a CSS ratio such as "16 / 9", which is the default. */
  ratio?: number | string
}
export interface TimelineItemOptions {
  title: string
  /** Visible time text. */
  time?: string
  /** Machine-readable value for the time element. */
  dateTime?: string
  color?: SemanticColor
  /** Marks the step in progress with aria-current="step". */
  current?: boolean
}
export interface KeyValueOptions {
  /** Defaults to horizontal: the label sits beside its value. */
  orientation?: Orientation
  divided?: boolean
}
export interface KeyValueItemOptions {
  label: string
}
export interface BannerOptions {
  /** Names the banner's region. Defaults to Announcement. */
  label?: string
  color?: SemanticColor
  dismissible?: boolean
  closeLabel?: string
  onDismiss?: () => void
}
export interface FloatingActionOptions {
  /** The accessible name, also shown as text when extended. */
  label: string
  extended?: boolean
  placement?: FloatingActionPlacement
  color?: SemanticColor
  size?: Size
  disabled?: boolean
}
export interface SidebarNavOptions {
  /** Names the navigation landmark. */
  label: string
}
export interface SidebarNavGroupOptions {
  title: string
  defaultOpen?: boolean
}

/** Custom properties for the layout primitives. Undefined entries keep the stylesheet default. */
export function stackStyle({ gap }: StackOptions): Record<'--stack-gap', string | undefined> {
  return { '--stack-gap': cssLength(gap) }
}
export function gridStyle({ columns, minItemWidth, gap }: GridOptions): Record<'--grid-columns' | '--grid-min' | '--grid-gap', string | undefined> {
  const count = columns !== undefined && Number.isFinite(columns) ? Math.max(1, Math.floor(columns)) : undefined
  return {
    '--grid-columns': count === undefined ? undefined : String(count),
    '--grid-min': cssLength(minItemWidth),
    '--grid-gap': cssLength(gap),
  }
}
export function aspectRatioStyle({ ratio }: AspectRatioOptions): Record<'--aspect-ratio', string | undefined> {
  return { '--aspect-ratio': ratio === undefined || ratio === '' ? undefined : String(ratio) }
}
