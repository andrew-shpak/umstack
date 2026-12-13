import { createMemo, createSignal, flush as flushSolid, For, Show } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, beforeEach, vi } from 'vitest'
import { checkboxGroupContract } from '../../core/test-support/checkbox-group-contract.js'
import type { CheckboxTestItem } from '../../core/test-support/checkbox-group-contract.js'
import { CheckboxGroup } from '../src/checkbox-group.js'
import { Checkbox } from '../src/checkbox.js'

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => vi.useRealTimers())

checkboxGroupContract('Solid', async initial => {
  const container = document.createElement('div'); document.body.append(container)
  const [options, setOptions] = createSignal({ ...initial })
  const destroy = render(() => {
    const items = createMemo(() => new Map(options().items!.map(item => [item.value, item])))
    return <form novalidate={options().noValidate}>
      <CheckboxGroup {...options().group}>
        <For each={[...items().keys()]}>{key => {
          const item = createMemo<CheckboxTestItem>(previous => items().get(key) ?? previous!)
          return <div><Checkbox {...item()}><strong>{item().label ?? item().value}</strong></Checkbox></div>
        }}</For>
        <Show when={options().nested}><CheckboxGroup name="inner" label="Inner" description="Inner help"><Checkbox value="a">Inner a</Checkbox></CheckboxGroup></Show>
      </CheckboxGroup>
      <button type="submit">Submit</button><button type="reset">Reset</button>
    </form>
  }, container)
  const flush = async () => { flushSolid(); vi.runAllTimers(); await Promise.resolve(); await Promise.resolve(); flushSolid() }
  await flush()
  return { container, flush, destroy, update: async next => { setOptions(previous => ({ ...previous, ...next })); await flush() } }
})
