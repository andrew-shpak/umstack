import { createRoot, on, ref } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, expect, it, vi } from 'vitest'
import { Avatar, AvatarGroup } from '../avatar.js'
import { User } from '../user.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

it('renders named fallback while loading, on failure, and after removing the source', async () => {
  const container = mount(<Avatar src="/first.png" name="Ada Lovelace" />)
  const avatar = container.querySelector<HTMLElement>('.avatar')!
  const image = container.querySelector('img')!
  const fallback = container.querySelector<HTMLElement>('.avatar-name')!
  expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace')
  expect(fallback.textContent).toBe('AL')
  expect(fallback.hidden).toBe(false)
  image.dispatchEvent(new Event('error'))
  await root.flush()
  expect(fallback.hidden).toBe(false)
  root.render(<Avatar src="/second.png" name="Grace Hopper" />)
  await root.flush()
  expect(container.querySelector('img')).toBe(image)
  expect(image.getAttribute('src')).toBe('/second.png')
  image.dispatchEvent(new Event('load'))
  await root.flush()
  expect(image.hidden).toBe(false)
  expect(container.querySelector<HTMLElement>('.avatar-name')!.hidden).toBe(true)
  root.render(<Avatar name="Grace Hopper" />)
  await root.flush()
  expect(image.hasAttribute('src')).toBe(false)
  expect(container.querySelector<HTMLElement>('.avatar-name')!.hidden).toBe(false)
  expect(container.querySelector('.avatar-name')!.textContent).toBe('GH')
})

it('uses current load callbacks and forwards root mixins without restarting the source', async () => {
  const first = vi.fn()
  const next = vi.fn()
  const clicked = vi.fn()
  const mounted = vi.fn()
  const container = mount(<Avatar src="/same.png" onLoad={first} mix={[on('click', clicked), ref(mounted)]} focusable />)
  const image = container.querySelector('img')!
  const writes = vi.spyOn(image, 'setAttribute')
  root.render(<Avatar src="/same.png" onLoad={next} color="danger" mix={[on('click', clicked), ref(mounted)]} focusable />)
  await root.flush()
  expect(writes.mock.calls.filter(([name]) => name === 'src')).toHaveLength(0)
  image.dispatchEvent(new Event('load'))
  await root.flush()
  expect(first).not.toHaveBeenCalled()
  expect(next).toHaveBeenCalledOnce()
  container.querySelector<HTMLElement>('.avatar')!.click()
  expect(clicked).toHaveBeenCalledOnce()
  expect(mounted).toHaveBeenCalledOnce()
  expect(container.querySelector('.avatar')!.getAttribute('tabindex')).toBe('0')
  root.render(<Avatar disabled focusable name="Disabled" />)
  await root.flush()
  expect(container.querySelector('.avatar')!.hasAttribute('tabindex')).toBe(false)
})

it('prioritizes custom fallback content and labels decorative avatars only once', () => {
  const container = mount(<div><Avatar name="Named" fallback={<strong>Custom</strong>} alt="Portrait" /><Avatar decorative name="Hidden" /><Avatar /></div>)
  expect(container.querySelector('.avatar-fallback strong')!.textContent).toBe('Custom')
  expect(container.querySelector('[aria-label="Portrait"]')!.getAttribute('role')).toBe('img')
  expect(container.querySelectorAll('.avatar')[1]!.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelector('.avatar-icon svg')).toBeTruthy()
})

it('composes User with Avatar and preserves rich content and focus through updates', async () => {
  const click = vi.fn()
  const container = mount(<User name={<strong>Ada Lovelace</strong>} avatarName="Ada Lovelace" description={<a href="#profile" mix={[on('click', click)]}>Profile</a>} avatarSrc="/broken.png" focusable />)
  const user = container.querySelector<HTMLElement>('.user')!
  const link = container.querySelector('a')!
  link.focus()
  container.querySelector('img')!.dispatchEvent(new Event('error'))
  await root.flush()
  expect(container.querySelector<HTMLElement>('.avatar-name')!.hidden).toBe(false)
  expect(container.querySelector('.avatar')!.getAttribute('aria-hidden')).toBe('true')
  root.render(<User name={<strong>Grace Hopper</strong>} avatarName="Grace Hopper" description={<a href="#profile" mix={[on('click', click)]}>Updated profile</a>} focusable><span>Online</span></User>)
  await root.flush()
  expect(container.querySelector('.user')).toBe(user)
  expect(container.querySelector('a')).toBe(link)
  expect(document.activeElement).toBe(link)
  expect(container.querySelector('.avatar-name')!.textContent).toBe('GH')
  expect(container.textContent).toContain('Online')
  link.click()
  expect(click).toHaveBeenCalledOnce()
})

it('passes avatar customization through User and supports a custom avatar', async () => {
  const container = mount(<User name="Ada" avatarProps={{ name: 'Custom Name', alt: 'Portrait', color: 'success', fallback: <em>Guest</em> }} disabled focusable />)
  expect(container.querySelector('.avatar')!.getAttribute('aria-label')).toBe('Portrait')
  expect(container.querySelector('.avatar')!.getAttribute('data-color')).toBe('success')
  expect(container.querySelector('.avatar-fallback em')!.textContent).toBe('Guest')
  expect(container.querySelector('.user')!.hasAttribute('tabindex')).toBe(false)
  root.render(<User name="Custom" avatar={<span class="custom-avatar">Custom avatar</span>} />)
  await root.flush()
  expect(container.querySelector('.avatar')).toBeNull()
  expect(container.querySelector('.custom-avatar')).toBeTruthy()
})

it('limits AvatarGroup children, updates totals, and preserves nodes when expanding', async () => {
  const avatars = [<Avatar key="a" name="Ada" />, <Avatar key="b" name="Grace" />, <Avatar key="c" name="Lin" />]
  const container = mount(<AvatarGroup setup={{ max: 2 }} label="Team">{avatars}</AvatarGroup>)
  const hidden = container.querySelector('[data-avatar-overflow]')!
  expect(hidden.getAttribute('aria-label')).toBe('Lin')
  expect(container.querySelector('.avatar-count')!.textContent).toBe('+1')
  root.render(<AvatarGroup max={3} total={12} grid>{avatars}</AvatarGroup>)
  await root.flush()
  expect(container.querySelector('[data-avatar-overflow]')).toBeNull()
  expect(hidden.isConnected).toBe(true)
  expect(container.querySelector('.avatar-count')!.getAttribute('aria-label')).toBe('12 more users')
  root.render(<AvatarGroup max={0}>{avatars}</AvatarGroup>)
  await root.flush()
  expect(container.querySelectorAll('[data-avatar-overflow]')).toHaveLength(3)
  expect(container.querySelector('.avatar-count')!.textContent).toBe('+3')
})
