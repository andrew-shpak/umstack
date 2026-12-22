<script lang="ts">
  import '@umstack/core/css/tabs'
  import type { Snippet } from 'svelte'

  interface Props {
    tabId: string
    selected?: boolean
    disabled?: boolean
    children?: Snippet
  }

  let { tabId, selected, disabled, children }: Props = $props()
</script>

<button
  type="button"
  class="tab"
  role="tab"
  id={`tab-${tabId}`}
  aria-selected={Boolean(selected)}
  aria-controls={`panel-${tabId}`}
  data-key={tabId}
  data-selected={selected ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
  {disabled}
  tabindex={selected ? 0 : -1}
>
  {#if children}{@render children()}{/if}
</button>
