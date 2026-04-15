<script lang="ts">
  import '@umstack/core/css/kbd'
  import type { Size, KbdKey } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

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

  interface Props {
    size?: Size
    keys?: KbdKey[]
    children?: Snippet
  }

  let {
    size,
    keys = [],
    children,
  }: Props = $props()
</script>

<kbd class="kbd" data-size={size}>
  {#each keys as key (key)}
    <abbr class="kbd-abbr" title={labels[key]}>{symbols[key]}</abbr>
  {/each}
  {#if children}<span>{@render children()}</span>{/if}
</kbd>
