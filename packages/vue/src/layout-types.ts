import type {
  AspectRatioOptions,
  BannerOptions,
  ContainerOptions,
  FloatingActionOptions,
  GridOptions,
  KeyValueItemOptions,
  KeyValueOptions,
  SidebarNavGroupOptions,
  SidebarNavOptions,
  StackOptions,
  TimelineItemOptions,
} from '@umstack/core'

export interface StackProps extends StackOptions {}
export interface GridProps extends GridOptions {}
export interface ContainerProps extends ContainerOptions {}
export interface AspectRatioProps extends AspectRatioOptions {}

export interface TimelineProps {
  /** Names the ordered timeline list. Defaults to Timeline. */
  label?: string
}
export interface TimelineItemProps extends TimelineItemOptions {}

export interface KeyValueProps extends KeyValueOptions {}
export interface KeyValueItemProps extends KeyValueItemOptions {}

export interface BannerProps extends BannerOptions {}
export interface FloatingActionProps extends FloatingActionOptions {}

export interface SidebarNavProps extends SidebarNavOptions {}
export interface SidebarNavGroupProps extends SidebarNavGroupOptions {}
