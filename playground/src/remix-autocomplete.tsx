import { createRoot, on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { Autocomplete } from '@umstack/remix/autocomplete'
import { MultiAutocomplete } from '@umstack/remix/multi-autocomplete'
import type { AutocompleteItem } from '@umstack/remix'

function AutoSaveExample(handle: Handle<{ multiple: boolean; items: readonly AutocompleteItem[] }>) {
  const setup = handle.props

  let form: HTMLFormElement | undefined
  let saved = 'No submission'
  let submissions = 0
  const name = setup.multiple ? 'destinations' : 'city'
  const bind = ref((node: HTMLFormElement) => { form = node })
  const save = () => form?.requestSubmit()
  return () => (
    <div>
      <form class="form" mix={[bind, on('submit', event => {
        event.preventDefault()
        saved = `Saved (${++submissions}): ${new FormData(event.currentTarget).getAll(name).join(', ')}`
        handle.update()
      })]}>
        {setup.multiple
          ? <MultiAutocomplete label="Auto-save destinations" name={name} items={setup.items} defaultValue={['kyiv']} required setup={{ clearable: true }} onSelectionChange={save} />
          : <Autocomplete label="Auto-save city" name={name} items={setup.items} required setup={{ clearable: true }} onSelectionChange={save} />}
        <button type="reset">Reset auto-save</button>
      </form>
      <output aria-live="polite">{saved}</output>
    </div>
  )
}

export function mountRemixAutocomplete(container: HTMLElement, multiple: boolean, items: readonly AutocompleteItem[]): () => void {
  const root = createRoot(container)
  root.render(<AutoSaveExample multiple={multiple} items={items} />)
  root.flush()
  return () => root.dispose()
}
