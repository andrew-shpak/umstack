import { createRoot } from '@remix-run/component'
import { afterEach, expect, it } from 'vitest'
import { Image } from '../image.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })

it('shows the fallback text only after the image fails to load', () => {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(<Image src="/missing.png" alt="Avatar" fallback="AS" />)
  root.flush()
  expect(container.querySelector('.img-fallback')).toBeNull()

  container.querySelector('img')!.dispatchEvent(new Event('error'))
  root.flush()

  expect(container.querySelector('.img-fallback')?.textContent).toBe('AS')
  expect(container.querySelector<HTMLElement>('.img-frame')?.dataset.loading).not.toBe('true')
})
