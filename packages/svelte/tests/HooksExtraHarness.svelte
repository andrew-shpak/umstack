<script lang="ts">
  import { untrack } from 'svelte'
  import {
    useAnnouncer,
    useCopy,
    useDebouncedValue,
    useDisclosure,
    useElementSize,
    useHotkey,
    useInteractOutside,
    useMediaQuery,
    useReducedMotion,
  } from '../src/hooks.js'

  let {
    onShortcut,
    onOpenChange,
    copyText = 'first',
  }: {
    onShortcut?: (tag: string) => void
    onOpenChange?: (open: boolean) => void
    copyText?: string
  } = $props()

  let tag = $state('initial')
  let boxEl: HTMLDivElement | undefined = $state()
  let text = $state(untrack(() => copyText))
  let query = $state('hello')

  const disclosure = useDisclosure({ defaultOpen: true, onOpenChange: (next) => onOpenChange?.(next) })
  const size = useElementSize(() => boxEl)
  const copy = useCopy(() => text)
  const debounced = useDebouncedValue(() => query, 100)
  const wide = useMediaQuery('(min-width: 800px)', false)
  const reduced = useReducedMotion()
  const announcer = useAnnouncer()

  useHotkey('mod+k', () => onShortcut?.(tag))
  useInteractOutside(() => boxEl, () => disclosure.close())

  export function setTag(next: string) {
    tag = next
  }
  export function setCopyText(next: string) {
    text = next
  }
  export function triggerAnnounce(message: string) {
    announcer.announce(message)
  }
</script>

<div bind:this={boxEl} data-extra="box"></div>
<output data-extra="open">{String($disclosure)}</output>
<output data-extra="size">{$size.width}x{$size.height}</output>
<output data-extra="copy">{$copy}</output>
<output data-extra="debounced">{$debounced}</output>
<output data-extra="media">{String($wide)}/{String($reduced)}</output>
<button type="button" data-extra="toggle" onclick={() => disclosure.toggle()}>Toggle</button>
<button type="button" data-extra="copy-btn" onclick={() => copy.copy()}>Copy</button>
