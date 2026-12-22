<script lang="ts">
  import { cls } from '@umstack/core'
  import type { KeyValueItemProps } from './key-value.js'
  import '@umstack/core/css/key-value'

  let {
    label,
    children,
    class: className,
    ...rest
  }: KeyValueItemProps = $props()
</script>

<div {...rest} class={cls('key-value-item', className as string | undefined)}>
  <dt class="key-value-label">{label}</dt>
  <dd class="key-value-value">{@render children?.()}</dd>
</div>
