<script lang="ts">
  import Select from '../src/Select.svelte'
  import Progress from '../src/Progress.svelte'
  import ProgressCircle from '../src/ProgressCircle.svelte'
  let value = $state<string | undefined>()
  export function getValue() { return value }
  const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]
</script>
<form>
  <Select bind:value defaultValue="a" name="choice" label="Choice" {options} />
  <Progress value={50} /><ProgressCircle value={75} />
</form>
