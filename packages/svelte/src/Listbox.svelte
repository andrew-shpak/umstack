<script lang="ts">
  import '@umstack/core/css/listbox'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    selectionMode?: 'single' | 'multiple'
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    selectionMode,
    children,
  }: Props = $props()
</script>

<div
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  class="listbox"
  role="listbox"
  aria-multiselectable={selectionMode === 'multiple' || undefined}
>
  {#if children}{@render children()}{/if}
</div>
