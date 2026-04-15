<script lang="ts">
  import '@umstack/core/css/divider'
  import type { Orientation } from '@umstack/core/types'

  interface Props {
    orientation?: Orientation
    color?: 'primary' | 'secondary'
  }

  let {
    orientation,
    color,
  }: Props = $props()
</script>

<hr
  class="divider"
  role="separator"
  aria-orientation={orientation ?? 'horizontal'}
  data-orientation={orientation}
  data-color={color}
/>
