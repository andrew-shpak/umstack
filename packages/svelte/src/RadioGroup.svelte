<script lang="ts">
  import '@umstack/core/css/radio'
  import type { SemanticColor, Size, Orientation } from '@umstack/core/types'
  import type { Snippet } from 'svelte'
  import { setContext } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    name?: string
    value?: string
    color?: SemanticColor
    size?: Size
    orientation?: Orientation
    disabled?: boolean
    required?: boolean
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    name,
    value = $bindable(undefined),
    color,
    size,
    orientation,
    disabled = false,
    required = false,
    children,
  }: Props = $props()

  setContext('um-radio-group', {
    get name() { return name },
    get value() { return value },
    set value(v: string | undefined) { value = v },
    get color() { return color },
    get size() { return size },
    get disabled() { return disabled },
    get required() { return required },
  })
</script>

<div
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  class="radio-group"
  role="radiogroup"
  aria-orientation={orientation === 'horizontal' ? 'horizontal' : 'vertical'}
  aria-disabled={disabled ? 'true' : undefined}
  aria-required={required ? 'true' : undefined}
  data-orientation={orientation}
  data-disabled={disabled ? 'true' : undefined}
>
  {#if children}{@render children()}{/if}
</div>
