<script lang="ts">
  import '@umstack/core/css/toggle-button'
  import type { Orientation } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    orientation?: Orientation
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    orientation = 'horizontal',
    children,
  }: Props = $props()
</script>

<div
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  class="toggle-btn-group"
  role="group"
  data-orientation={orientation}
>
  {#if children}{@render children()}{/if}
</div>
