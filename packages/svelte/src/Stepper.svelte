<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import { cls, bindStepper } from '@umstack/core'
  import type { StepperOptions } from '@umstack/core'
  import '@umstack/core/css/stepper'
  type Props = StepperOptions & { children?: Snippet; class?: string }
  let p: Props = $props()
  const id = $props.id()
  let root: HTMLElement
  let binding: ReturnType<typeof bindStepper> | undefined
  onMount(() => {
    binding = bindStepper(root, () => p)
    return () => binding?.dispose()
  })
  $effect(() => {
    p.activeStep
    p.disabled
    p.error
    p.orientation
    binding?.sync()
  })
</script>

<nav
  bind:this={root}
  class={cls('stepper', p.class)}
  aria-label={p.label ?? 'Progress'}
  data-orientation={p.orientation}
  data-disabled={p.disabled || undefined}
  data-disable-animation={p.disableAnimation ? '' : undefined}
>
  <ol class="stepper-list">{@render p.children?.()}</ol>
</nav>
