<script lang="ts">
  import { Checkbox } from '@umstack/svelte/checkbox'
  import { CheckboxGroup } from '@umstack/svelte/checkbox-group'
  import { Form } from '@umstack/svelte/form'
  let value = $state(['kyiv'])
  let requested = $state(['kyiv'])
  let requests = $state(0)
  let accept = $state(true)
  let readOnly = $state(false)
  let disabled = $state(false)
  let aria = $state(false)
  let extra = $state(false)
  let cancelReset = $state(false)
  let saved = $state('Not submitted')
</script>

{#snippet cities()}
  <Checkbox value="kyiv"><strong>Kyiv</strong></Checkbox>
  <Checkbox value="lviv" radius="none" lineThrough={false}>Lviv</Checkbox>
  {#if extra}<Checkbox value="odesa" indeterminate>Odesa</Checkbox>{/if}
  <Checkbox value="kharkiv" disabled>Kharkiv</Checkbox>
{/snippet}

<div data-checkbox-group-demo="Svelte">
  <label><input type="checkbox" bind:checked={accept} /> Accept selection changes</label>
  <CheckboxGroup name="controlled" label="Svelte controlled destinations" {value} onValueChange={next => {
    requests++; requested = next; if (accept) value = next
  }}>{@render cities()}</CheckboxGroup>
  <output class="selection-status" aria-live="polite">Requested {requested.join(',')}; accepted {value.join(',')}; changes {requests}</output>
  <div class="showcase__row">
    <label><input type="checkbox" bind:checked={readOnly} /> Readonly group</label>
    <label><input type="checkbox" bind:checked={disabled} /> Disabled group</label>
    <label><input type="checkbox" bind:checked={aria} /> ARIA validation</label>
    <label><input type="checkbox" bind:checked={cancelReset} /> Cancel reset</label>
    <button type="button" onclick={() => { extra = !extra }}>Toggle Odesa</button>
  </div>
  <Form validationBehavior={aria ? 'aria' : 'native'} onsubmit={event => {
    event.preventDefault(); saved = `Saved ${new FormData(event.target as HTMLFormElement).getAll('destinations').join(',') || 'none'}`
  }} onreset={event => { if (cancelReset) event.preventDefault() }}>
    <CheckboxGroup name="destinations" label="Svelte required destinations" defaultValue={['kyiv']} required
      description="Choose at least one destination" {readOnly} {disabled} orientation="horizontal" color="success" size="lg" radius="full" lineThrough>
      {@render cities()}
    </CheckboxGroup>
    <button type="submit">Save destinations</button><button type="reset">Reset destinations</button>
  </Form>
  <output class="form-status" aria-live="polite">{saved}</output>
</div>
