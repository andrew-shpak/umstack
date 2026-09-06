<script lang="ts">
  import { onMount, setContext } from 'svelte'
  import { CheckboxGroupState } from '@umstack/core'
  import type { CheckboxGroupBinding, CheckboxGroupSnapshot } from '@umstack/core'
  import type { CheckboxGroupProps } from './checkbox-group-types.js'
  import { checkboxGroupKey } from './checkbox-group-context.js'
  import '@umstack/core/css/checkbox-group'

  let { value, defaultValue, required, disabled, readOnly, validationBehavior, validationState, errorMessage, validate,
    name, label, description, orientation, color, size, radius, lineThrough, disableAnimation, children, onValueChange,
    class: className, ...rest }: CheckboxGroupProps = $props()
  const componentId = $props.id()
  const id = `${componentId}-checkbox-group-helper`
  const selection = new CheckboxGroupState()
  let version = $state(0)
  let fieldset: HTMLFieldSetElement | undefined = $state()
  let noValidate = $state(false)
  const inputs = new Set<() => void>()
  const snapshot: CheckboxGroupSnapshot = $derived.by(() => {
    version
    const options = { value, defaultValue, required, disabled, readOnly, validationState, errorMessage, validate,
      name, label, description, orientation, color, size, radius, lineThrough, disableAnimation,
      validationBehavior: validationBehavior ?? (noValidate ? 'aria' : 'native') as 'aria' | 'native' }
    selection.update(options)
    const invalid = selection.invalid
    const helper = invalid ? selection.error : description
    return { value: selection.value, defaultValue: selection.defaultValue, invalid, nativeError: selection.nativeError,
      helper, helperId: helper ? id : undefined, options }
  })
  function syncInputs() { for (const sync of inputs) sync() }
  function refresh() { version++; syncInputs() }
  setContext<CheckboxGroupBinding>(checkboxGroupKey, {
    get snapshot() { return snapshot },
    select(value, checked) {
      snapshot
      const next = selection.select(value, checked)
      if (!next) return
      refresh()
      onValueChange?.(next)
    },
    reportInvalid() { selection.reportInvalid(); refresh() },
    register(sync) { inputs.add(sync); sync(); return () => { inputs.delete(sync) } },
  })
  $effect(() => { snapshot; syncInputs() })
  onMount(() => {
    const form = fieldset?.closest('form')
    if (!form) return
    let active = true
    const updateForm = () => { noValidate = form.noValidate }
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      selection.reset(); refresh()
    })
    updateForm()
    form.addEventListener('reset', reset)
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    return () => { active = false; form.removeEventListener('reset', reset); observer.disconnect(); inputs.clear() }
  })
</script>

<fieldset {...rest} bind:this={fieldset} class={['checkbox-group', className]} {disabled}
  aria-describedby={[rest['aria-describedby'], snapshot.helperId].filter(Boolean).join(' ') || undefined}
  data-invalid={snapshot.invalid || undefined}
  data-required={required || undefined} data-orientation={orientation}>
  {#if label}<legend class="checkbox-group-label">{label}</legend>{/if}
  <div class="checkbox-group-options">{#if children}{@render children()}{/if}</div>
  {#if snapshot.helper}<div id={snapshot.helperId} class="checkbox-group-helper">{snapshot.helper}</div>{/if}
</fieldset>
