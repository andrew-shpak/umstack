<script lang="ts">
  import Accordion from '../src/Accordion.svelte'
  import AccordionItem from '../src/AccordionItem.svelte'
  import Avatar from '../src/Avatar.svelte'
  import AvatarGroup from '../src/AvatarGroup.svelte'
  import Dropdown from '../src/Dropdown.svelte'
  import Upload from '../src/Upload.svelte'

  let { max = 2, selectionMode = 'single' }: { max?: number; selectionMode?: 'single' | 'multiple' } = $props()
</script>

<Accordion {selectionMode}>
  <AccordionItem title="First">
    <Accordion><AccordionItem title="Nested">Nested content</AccordionItem></Accordion>
  </AccordionItem>
  <AccordionItem title="Second">Second content</AccordionItem>
</Accordion>
<AvatarGroup {max}>
  <Avatar name="Ada" /><Avatar name="Bob" /><Avatar name="Cyd" />
</AvatarGroup>
<Dropdown defaultOpen>{#snippet trigger()}Open{/snippet}Items</Dropdown>
<Upload name="files" multiple maxSize={4} maxFiles={2} />
