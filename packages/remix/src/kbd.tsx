import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Size, KbdKey } from '@umstack/core'
import '@umstack/core/css/kbd'

const symbols: Record<KbdKey, string> = {
  command: '\u2318',
  shift: '\u21E7',
  ctrl: '\u2303',
  option: '\u2325',
  enter: '\u21B5',
  delete: '\u232B',
  escape: '\u238B',
  tab: '\u21E5',
  capslock: '\u21EA',
  up: '\u2191',
  right: '\u2192',
  down: '\u2193',
  left: '\u2190',
  pageup: '\u21DE',
  pagedown: '\u21DF',
  home: '\u2196',
  end: '\u2198',
  help: '?',
  space: '\u2423',
}

const labels: Record<KbdKey, string> = {
  command: 'Command',
  shift: 'Shift',
  ctrl: 'Control',
  option: 'Option',
  enter: 'Enter',
  delete: 'Delete',
  escape: 'Escape',
  tab: 'Tab',
  capslock: 'Caps Lock',
  up: 'Up',
  right: 'Right',
  down: 'Down',
  left: 'Left',
  pageup: 'Page Up',
  pagedown: 'Page Down',
  home: 'Home',
  end: 'End',
  help: 'Help',
  space: 'Space',
}

export interface KbdSetup {
  size?: Size
}

export interface KbdProps {
  keys?: KbdKey[]
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export function Kbd(handle: Handle<KbdProps & { setup?: KbdSetup }>) {
  const setup = handle.props.setup ?? {}

  let { size } = setup

  return () => {
    const { keys, class: className, children, mix } = handle.props
    return (
    <kbd class={cls('kbd', className)} data-size={size} mix={mix}>
      {keys?.map((key) => (
        <abbr key={key} class="kbd-abbr" title={labels[key]}>
          {symbols[key]}
        </abbr>
      ))}
      {children && <span>{children}</span>}
    </kbd>
  )
  }
}
