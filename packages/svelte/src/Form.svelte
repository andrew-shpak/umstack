<script lang="ts">
  import '@umstack/core/css/form'
  import type { ValidationBehavior } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    validationBehavior?: ValidationBehavior
    inline?: boolean
    children?: Snippet
    onsubmit?: (e: SubmitEvent) => void
    onreset?: (e: Event) => void
    oninvalid?: (e: Event) => void
  }

  let {
    validationBehavior = 'native',
    inline = false,
    children,
    onsubmit,
    onreset,
    oninvalid,
  }: Props = $props()
</script>

<form
  class="form"
  data-inline={inline ? 'true' : undefined}
  novalidate={validationBehavior !== 'native' || undefined}
  {onsubmit}
  {onreset}
  {oninvalid}
>
  {#if children}{@render children()}{/if}
</form>
