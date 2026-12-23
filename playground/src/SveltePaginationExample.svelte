<script lang="ts">
  import { Pagination } from '@umstack/svelte/pagination'
  let page = $state(5)
  let total = $state(20)
  let requests = $state(0)
  let requested = $state(5)
  let accept = $state(true)
  let disabled = $state(false)
  let compact = $state(false)
  let rtl = $state(false)
</script>

<form data-pagination-demo="Svelte" onsubmit={event => event.preventDefault()}>
  <label><input type="checkbox" bind:checked={accept} /> Accept page changes</label>
  <div class="showcase__row">
    <button type="button" onclick={() => { total = total === 20 ? 3 : 20 }}>Change page count</button>
    <button type="button" onclick={() => { disabled = !disabled }}>Toggle disabled</button>
    <button type="button" onclick={() => { compact = !compact }}>Toggle compact</button>
    <button type="button" onclick={() => { rtl = !rtl }}>Toggle direction</button>
  </div>
  <Pagination {total} {page} label="Svelte pages" showControls loop dotsJump={3} size="lg" color="success" radius="full"
    {disabled} {compact} dir={rtl ? 'rtl' : 'ltr'} onPageChange={next => {
      requests++; requested = next
      if (accept) page = next
    }}>
    {#snippet item(item)}
      {#if typeof item.value === 'number'}<strong>Ch. {item.page}</strong>
      {:else}<span class={{ 'pagination-chevron': item.value === 'previous' || item.value === 'next' }}>{item.text}</span>{/if}
    {/snippet}
    {#snippet summary({ page, total })}Chapter {page} of {total}{/snippet}
  </Pagination>
  <output aria-live="polite">Requested {requested}; accepted {page}; changes {requests}</output>
</form>
