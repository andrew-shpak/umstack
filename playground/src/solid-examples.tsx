/** @jsxImportSource @solidjs/web */
import { createStore, Show } from 'solid-js'
import { render } from '@solidjs/web'
import { Pagination } from '@umstack/solid/pagination'
import { Checkbox } from '@umstack/solid/checkbox'
import { CheckboxGroup } from '@umstack/solid/checkbox-group'
import { Form } from '@umstack/solid/form'

function PaginationExample() {
  const [state, setState] = createStore({ page: 5, total: 20, requests: 0, requested: 5, accept: true, disabled: false, compact: false, rtl: false })
  return <form data-pagination-demo="Solid" onSubmit={event => event.preventDefault()}>
    <label><input type="checkbox" checked={state.accept} onChange={event => setState(draft => { draft.accept = event.currentTarget.checked })} /> Accept page changes</label>
    <div class="showcase__row">
      <button type="button" onClick={() => setState(draft => { draft.total = state.total === 20 ? 3 : 20 })}>Change page count</button>
      <button type="button" onClick={() => setState(draft => { draft.disabled = !state.disabled })}>Toggle disabled</button>
      <button type="button" onClick={() => setState(draft => { draft.compact = !state.compact })}>Toggle compact</button>
      <button type="button" onClick={() => setState(draft => { draft.rtl = !state.rtl })}>Toggle direction</button>
    </div>
    <Pagination total={state.total} page={state.page} label="Solid pages" showControls loop dotsJump={3} size="lg" color="success" radius="full"
      disabled={state.disabled} compact={state.compact} dir={state.rtl ? 'rtl' : 'ltr'} onPageChange={page => {
        setState(draft => {
          draft.requests++
          draft.requested = page
          if (draft.accept) draft.page = page
        })
      }} renderItem={item => typeof item.value === 'number' ? <strong>Ch. {item.page}</strong>
        : <span class={{ 'pagination-chevron': item.value === 'previous' || item.value === 'next' }}>{item.text}</span>}
      renderSummary={(page, total) => `Chapter ${page} of ${total}`} />
    <output aria-live="polite">Requested {state.requested}; accepted {state.page}; changes {state.requests}</output>
  </form>
}

function Cities(props: { extra: boolean }) {
  return <>
    <Checkbox value="kyiv"><strong>Kyiv</strong></Checkbox>
    <Checkbox value="lviv" radius="none" lineThrough={false}>Lviv</Checkbox>
    <Show when={props.extra}><Checkbox value="odesa" indeterminate>Odesa</Checkbox></Show>
    <Checkbox value="kharkiv" disabled>Kharkiv</Checkbox>
  </>
}

function CheckboxGroupExample() {
  const [state, setState] = createStore({ value: ['kyiv'], requests: 0, requested: ['kyiv'], accept: true, readOnly: false, disabled: false,
    aria: false, extra: false, cancelReset: false, saved: 'Not submitted' })
  return <div data-checkbox-group-demo="Solid">
    <label><input type="checkbox" checked={state.accept} onChange={event => setState(draft => { draft.accept = event.currentTarget.checked })} /> Accept selection changes</label>
    <CheckboxGroup name="controlled" label="Solid controlled destinations" value={state.value} onValueChange={value => {
      setState(draft => {
        draft.requests++
        draft.requested = value
        if (draft.accept) draft.value = value
      })
    }}><Cities extra={state.extra} /></CheckboxGroup>
    <output class="selection-status" aria-live="polite">Requested {state.requested.join(',')}; accepted {state.value.join(',')}; changes {state.requests}</output>
    <div class="showcase__row">
      <label><input type="checkbox" checked={state.readOnly} onChange={event => setState(draft => { draft.readOnly = event.currentTarget.checked })} /> Readonly group</label>
      <label><input type="checkbox" checked={state.disabled} onChange={event => setState(draft => { draft.disabled = event.currentTarget.checked })} /> Disabled group</label>
      <label><input type="checkbox" checked={state.aria} onChange={event => setState(draft => { draft.aria = event.currentTarget.checked })} /> ARIA validation</label>
      <label><input type="checkbox" checked={state.cancelReset} onChange={event => setState(draft => { draft.cancelReset = event.currentTarget.checked })} /> Cancel reset</label>
      <button type="button" onClick={() => setState(draft => { draft.extra = !state.extra })}>Toggle Odesa</button>
    </div>
    <Form validationBehavior={state.aria ? 'aria' : 'native'} onSubmit={event => {
      event.preventDefault(); setState(draft => { draft.saved = `Saved ${new FormData(event.currentTarget).getAll('destinations').join(',') || 'none'}` })
    }} onReset={event => { if (state.cancelReset) event.preventDefault() }}>
      <CheckboxGroup name="destinations" label="Solid required destinations" defaultValue={['kyiv']} required
        description="Choose at least one destination" readOnly={state.readOnly} disabled={state.disabled}
        orientation="horizontal" color="success" size="lg" radius="full" lineThrough><Cities extra={state.extra} /></CheckboxGroup>
      <button type="submit">Save destinations</button><button type="reset">Reset destinations</button>
    </Form>
    <output class="form-status" aria-live="polite">{state.saved}</output>
  </div>
}

export function mountSolidPagination(container: HTMLElement): () => void { return render(PaginationExample, container) }
export function mountSolidCheckboxGroup(container: HTMLElement): () => void { return render(CheckboxGroupExample, container) }
