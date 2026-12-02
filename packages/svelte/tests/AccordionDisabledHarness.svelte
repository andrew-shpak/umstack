<script lang="ts">
  import Accordion from '../src/Accordion.svelte'
  import AccordionItem from '../src/AccordionItem.svelte'
</script>

<Accordion>
  <AccordionItem title="Locked" disabled>Hidden</AccordionItem>
  <AccordionItem title="Open">Shown</AccordionItem>
</Accordion>
