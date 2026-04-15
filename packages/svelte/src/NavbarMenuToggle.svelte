<script lang="ts">
  import '@umstack/core/css/navbar'
  import type { Snippet } from 'svelte'

  interface Props {
    isOpen?: boolean
    onChange?: (isOpen: boolean) => void
    children?: Snippet
  }

  let { isOpen, onChange, children }: Props = $props()

  function handleClick() {
    onChange?.(!isOpen)
  }
</script>

<button
  type="button"
  class="navbar-toggle"
  aria-label="Toggle navigation"
  aria-expanded={isOpen || undefined}
  onclick={handleClick}
>
  {#if children}
    {@render children()}
  {:else}
    <span class="navbar-toggle-icon">&#x2630;</span>
  {/if}
</button>
