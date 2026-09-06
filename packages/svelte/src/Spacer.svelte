<script lang="ts">
  import '@umstack/core/css/spacer'

  interface Props {
    x?: string
    y?: string
    inline?: boolean
  }

  let {
    x,
    y,
    inline = false,
  }: Props = $props()
</script>

<div
  class="spacer"
  style:--spacer-x={x}
  style:--spacer-y={y}
  aria-hidden="true"
  data-inline={inline || undefined}
></div>
