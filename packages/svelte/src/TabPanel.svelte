<script lang="ts">
  import '@umstack/core/css/tabs'
  import type { Snippet } from 'svelte'

  interface Props {
    tabId: string
    hidden?: boolean
    children?: Snippet
  }

  let { tabId, hidden, children }: Props = $props()
</script>

<div
  class="tab-panel"
  role="tabpanel"
  id={`panel-${tabId}`}
  aria-labelledby={`tab-${tabId}`}
  data-key={tabId}
  data-hidden={hidden ? 'true' : undefined}
  hidden={hidden || undefined}
>
  {#if children}{@render children()}{/if}
</div>
