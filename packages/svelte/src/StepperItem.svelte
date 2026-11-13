<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import { cls } from '@umstack/core'
  import type { StepperItemOptions } from '@umstack/core'
  import '@umstack/core/css/stepper'
  type Props = StepperItemOptions & {
    title?: string
    description?: string
    errorMessage?: string
    icon?: Snippet
    class?: string
  }
  let p: Props = $props()
  const id = $props.id()
</script>

<li
  class={cls('stepper-item', p.class)}
  data-value={p.value}
  data-item-disabled={String(!!p.disabled)}
  data-error-prop={String(!!p.error)}
  data-completed-prop={p.completed === undefined
    ? undefined
    : String(p.completed)}
>
  <button
    type="button"
    class="stepper-trigger"
    disabled={p.disabled}
    aria-controls={p.panelId}
    aria-label={p.ariaLabel}
    data-label={p.ariaLabel}
    ><span class="stepper-circle" aria-hidden="true"
      ><span class="stepper-number"></span>{#if p.icon != null}<span
          class="stepper-icon">{@render p.icon?.()}</span
        >{/if}<span class="stepper-check" hidden
        ><svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"><path d="m5 12 4 4L19 6" /></svg
        ></span
      ><span class="stepper-error-icon" hidden
        ><svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"><path d="m12 3 10 18H2L12 3Z M12 9v5m0 3h.01" /></svg
        ></span
      ><span class="stepper-pulse" hidden></span></span
    ><span class="stepper-label"
      ><span class="stepper-caption"></span><span class="stepper-title"
        >{p.title}</span
      ></span
    ></button
  >{#if p.description != null}<span
      class="stepper-description"
      id={id + '-description'}>{p.description}</span
    >{/if}{#if p.errorMessage != null}<span
      class="stepper-error-message"
      role="status"
      id={id + '-error'}>{p.errorMessage}</span
    >{/if}<span class="stepper-connector" aria-hidden="true"></span>
</li>
