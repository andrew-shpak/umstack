import { section, showcase } from './showcase'

/* ── Autocomplete ────────────────────────────── */

const autocompleteFoods = [
  { value: 'apple', label: 'Apple', section: 'Fruit' },
  { value: 'banana', label: 'Banana', section: 'Fruit', disabled: true },
  { value: 'cafe', label: 'Café', section: 'Drinks', description: 'Freshly brewed' },
  { value: 'tea', label: 'Tea', section: 'Drinks' },
]

const autocompleteCities = [
  { value: 'kyiv', label: 'Kyiv', section: 'Ukraine' },
  { value: 'lviv', label: 'Lviv', section: 'Ukraine' },
  { value: 'kharkiv', label: 'Kharkiv', section: 'Ukraine', disabled: true },
  { value: 'paris', label: 'Paris', section: 'Europe' },
  { value: 'quebec', label: 'Québec', section: 'Canada' },
]

function bindAutocompleteSearch(node: HTMLElement, options: typeof autocompleteCities) {
  let request = 0
  node.addEventListener('um-input-change', event => {
    const query = (event as CustomEvent<{ value: string }>).detail.value
    const current = ++request
    node.setAttribute('loading', '')
    setTimeout(() => {
      if (!node.isConnected || current !== request) return
      ;(node as HTMLElement & { items: typeof options }).items = options.filter(item => item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
      node.removeAttribute('loading')
    }, 180)
  })
}

export function autocompletePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Selection and form', `<um-form><um-autocomplete label="Favorite food" name="food" required clearable description="Choose a suggestion to save its value"></um-autocomplete>
      <um-button type="submit">Save food</um-button><um-button type="reset">Reset food</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Async filtering', '<um-autocomplete label="Search cities" filter="false" placeholder="Type a city" clearable></um-autocomplete>'),
    section('Custom content', '<um-autocomplete label="Custom food" clearable><span slot="selector-icon" aria-hidden="true">↓</span></um-autocomplete>'),
    section('Large collection', '<um-autocomplete label="Numbered items" virtualized item-height="40" max-listbox-height="200"></um-autocomplete><output aria-live="polite">No selection</output>'),
    section('States', '<um-autocomplete label="Readonly food" default-value="apple" read-only clearable></um-autocomplete><um-autocomplete label="Disabled food" disabled default-value="cafe"></um-autocomplete>'),
    section('Web auto-save', '<div id="autocomplete-auto-save"><um-form><um-autocomplete label="Auto-save city" name="city" required clearable></um-autocomplete><um-button type="reset">Reset auto-save</um-button></um-form><output aria-live="polite">No submission</output></div>'),
    section('Remix auto-save', '<div id="remix-autocomplete-demo"></div>'),
  )
  const fields = [...c.querySelectorAll<HTMLElement & { items: typeof autocompleteFoods; renderItem?: (item: typeof autocompleteFoods[number]) => Node }>('um-autocomplete')]
  for (const field of fields) field.items = autocompleteFoods
  fields[1]!.items = []
  bindAutocompleteSearch(fields[1]!, autocompleteCities)
  fields[2]!.renderItem = item => { const strong = document.createElement('strong'); strong.textContent = item.label; return strong }
  fields[3]!.items = Array.from({ length: 1000 }, (_, index) => ({ value: `item-${index}`, label: `Item ${index}`, section: index < 500 ? 'First half' : 'Second half' }))
  fields[3]!.addEventListener('um-selection-change', event => {
    c.querySelectorAll('output')[1]!.textContent = `Selected: ${(event as CustomEvent<{ value: string }>).detail.value}`
  })
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    c.querySelector('output')!.textContent = `Saved: ${(event as CustomEvent<{ data: FormData }>).detail.data.get('food')}`
  })
  return bindAutocompleteAutoSave(c, false)
}

export function multiAutocompletePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Selection and form', `<um-form><um-multi-autocomplete label="Destinations" name="destinations" default-value='["kyiv"]' required clearable></um-multi-autocomplete>
      <um-button type="submit">Save destinations</um-button><um-button type="reset">Reset destinations</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Async filtering', `<um-multi-autocomplete label="Search destinations" default-value='["kyiv"]' filter="false" clearable></um-multi-autocomplete>`),
    section('Locked selections', `<um-multi-autocomplete label="Fixed destinations" default-value='["kharkiv","lviv"]' clearable></um-multi-autocomplete>`),
    section('Readonly and disabled', `<um-multi-autocomplete label="Readonly destinations" default-value='["kyiv","lviv"]' read-only clearable></um-multi-autocomplete><um-multi-autocomplete label="Disabled destinations" default-value='["paris"]' disabled></um-multi-autocomplete>`),
    section('Web auto-save', `<div id="autocomplete-auto-save"><um-form><um-multi-autocomplete label="Auto-save destinations" name="destinations" default-value='["kyiv"]' required clearable></um-multi-autocomplete><um-button type="reset">Reset auto-save</um-button></um-form><output aria-live="polite">No submission</output></div>`),
    section('Remix auto-save', '<div id="remix-autocomplete-demo"></div>'),
  )
  const fields = [...c.querySelectorAll<HTMLElement & { items: typeof autocompleteCities }>('um-multi-autocomplete')]
  for (const field of fields) field.items = autocompleteCities
  bindAutocompleteSearch(fields[1]!, autocompleteCities)
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.getAll('destinations').join(', ')}`
  })
  return bindAutocompleteAutoSave(c, true)
}

function bindAutocompleteAutoSave(c: HTMLElement, multiple: boolean) {
  const demo = c.querySelector('#autocomplete-auto-save')!
  const field = demo.querySelector<HTMLElement & { items: typeof autocompleteCities }>('um-autocomplete, um-multi-autocomplete')!
  field.items = autocompleteCities
  let submissions = 0
  demo.addEventListener('um-selection-change', () => demo.querySelector('form')!.requestSubmit())
  demo.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    demo.querySelector('output')!.textContent = `Saved (${++submissions}): ${data.getAll(multiple ? 'destinations' : 'city').join(', ')}`
  })
  let disposed = false
  let dispose: (() => void) | undefined
  void import('./remix-autocomplete').then(({ mountRemixAutocomplete }) => {
    if (!disposed) dispose = mountRemixAutocomplete(c.querySelector('#remix-autocomplete-demo')!, multiple, autocompleteCities)
  })
  return () => { disposed = true; dispose?.() }
}
