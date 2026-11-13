import { createRoot, on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { Form, Link, NavLink, Button } from '@umstack/remix'

function NavigationExample(handle: Handle) {
  let prefetch: 'intent' | 'viewport' = 'intent'
  let destination = 'Choose a destination'
  return () => <div>
    <label>Prefetch mode <select value={prefetch} mix={on('change', event => {
      prefetch = event.currentTarget.value as typeof prefetch
      void handle.update()
    })}>
      <option value="intent">On intent</option>
      <option value="viewport">In viewport</option>
    </select></label>
    <nav aria-label="Remix navigation example">
      <NavLink href="/courses" prefetch={prefetch} resetFocus="manual" active={destination === 'Courses'}
        onClick={event => { event.preventDefault(); destination = 'Courses'; void handle.update() }}>Courses</NavLink>
      <Link href="/students" prefetch={prefetch} resetScroll="manual"
        mix={on('click', event => { event.preventDefault(); destination = 'Students'; void handle.update() })}>Students</Link>
    </nav>
    <output aria-live="polite">{destination}; prefetch: {prefetch}</output>
    <p>The links expose Remix navigation attributes. Frame fetching requires run() in the host application; this preview keeps navigation local.</p>
  </div>
}

function FormExample(handle: Handle) {
  let saved = 'No submission'
  return () => <Form action="/profile" method="post" frameTarget="profile" resetFocus="manual"
    mix={on('submit', event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget, event.submitter)
      saved = `${data.get('displayName')} — ${data.get('intent')}`
      void handle.update()
    })}>
    <label>Display name <input name="displayName" required /></label>
    <Button setup={{ type: 'submit', color: 'primary' }} name="intent" value="save">Save profile</Button>
    <output aria-live="polite">{saved}</output>
  </Form>
}

export function mountRemixNavigation(container: HTMLElement, kind: 'link' | 'form'): () => void {
  const root = createRoot(container)
  root.render(kind === 'form' ? <FormExample /> : <NavigationExample />)
  root.flush()
  return () => root.dispose()
}
