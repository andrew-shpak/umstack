<script lang="ts">
  import {
    useAnnouncer,
    useCopy,
    useDebouncedValue,
    useDisclosure,
    useElementSize,
    useHotkey,
    useInteractOutside,
  } from '../src/hooks.js'

  const disclosure = useDisclosure()
  let toggleEl: HTMLButtonElement | undefined = $state()
  let panelEl: HTMLDivElement | undefined = $state()
  let query = $state('')

  const debounced = useDebouncedValue(() => query, 200)
  const copy = useCopy('course-42')
  const size = useElementSize()
  const announcer = useAnnouncer()

  useInteractOutside(() => [panelEl, toggleEl], () => disclosure.close())
  useHotkey('mod+k', () => disclosure.open())
</script>

<button bind:this={toggleEl} type="button" data-hook="toggle" onclick={() => disclosure.toggle()}>Toggle</button>
<output data-hook="open">{String($disclosure)}</output>
<div bind:this={panelEl} data-hook="panel">Panel</div>
<input data-hook="query" aria-label="Query" value={query} oninput={(event) => { query = event.currentTarget.value }} />
<output data-hook="debounced">{$debounced}</output>
<button type="button" data-hook="copy" onclick={() => copy.copy()}>Copy</button>
<output data-hook="copy-state">{$copy}</output>
<div data-hook="measured" {@attach size.attach}>Box</div>
<output data-hook="size">{$size.width}x{$size.height}</output>
<button type="button" data-hook="announce" onclick={() => announcer.announce('Saved')}>Announce</button>
