<script lang="ts">
  import '@umstack/core/css/table'
  import type { Snippet } from 'svelte'

  interface Props {
    colSpan?: number
    children?: Snippet
    empty?: Snippet
  }

  let { colSpan = 1, children, empty }: Props = $props()
</script>

<tbody class="table-body">
  {#if children}
    {@render children()}
  {:else if empty}
    <tr class="table-row table-empty-row">
      <td class="table-cell table-empty" colspan={colSpan}>
        {@render empty()}
      </td>
    </tr>
  {/if}
</tbody>
