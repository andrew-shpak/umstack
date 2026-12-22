import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmAvatar, UmAvatarGroup } from '../elements/um-avatar.js'
import { UmUser } from '../elements/um-user.js'

beforeAll(() => {
  for (const [name, type] of Object.entries({ 'um-avatar': UmAvatar, 'um-avatar-group': UmAvatarGroup, 'um-user': UmUser })) {
    if (!customElements.get(name)) customElements.define(name, type)
  }
})
afterEach(() => document.body.replaceChildren())
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
function mount<T extends HTMLElement>(tag: string, content = '') {
  const node = document.createElement(tag) as T
  node.innerHTML = content
  document.body.append(node)
  return node
}

it('shows a labeled fallback on error and recovers when the source changes', () => {
  const avatar = mount<UmAvatar>('um-avatar')
  avatar.setAttribute('name', 'Élodie Smith')
  avatar.setAttribute('src', '/missing.png')
  const image = avatar.querySelector('img')!
  const fallback = avatar.querySelector<HTMLElement>('.avatar-name')!
  const failed = vi.fn()
  avatar.addEventListener('um-error', failed)
  image.dispatchEvent(new Event('error'))
  image.dispatchEvent(new Event('error'))
  expect(failed).toHaveBeenCalledOnce()
  expect(fallback.hidden).toBe(false)
  expect(fallback.textContent).toBe('ÉS')
  expect(avatar.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('Élodie Smith')
  avatar.setAttribute('src', '/valid.png')
  expect(avatar.querySelector('img')).toBe(image)
  expect(image.hidden).toBe(true)
  image.dispatchEvent(new Event('load'))
  expect(image.hidden).toBe(false)
  expect(fallback.hidden).toBe(true)
  avatar.removeAttribute('src')
  expect(fallback.hidden).toBe(false)
  expect(image.hasAttribute('src')).toBe(false)
})

it('keeps image nodes and requests through styling changes and reconnects', () => {
  const avatar = mount<UmAvatar>('um-avatar')
  avatar.setAttribute('src', '/portrait.png')
  const image = avatar.querySelector('img')!
  const writes = vi.spyOn(image, 'setAttribute')
  avatar.setAttribute('color', 'success')
  avatar.setAttribute('size', 'lg')
  avatar.remove()
  document.body.append(avatar)
  expect(avatar.querySelector('img')).toBe(image)
  expect(writes.mock.calls.filter(([name]) => name === 'src')).toHaveLength(0)
  const loaded = vi.fn()
  avatar.addEventListener('um-load', loaded)
  image.dispatchEvent(new Event('load'))
  expect(loaded).toHaveBeenCalledOnce()
  avatar.remove()
  image.dispatchEvent(new Event('error'))
  expect(image.dataset.loaded).toBe('true')
})

it('supports custom fallback content, decorative images and optional focus', async () => {
  const avatar = mount<UmAvatar>('um-avatar', '<strong slot="fallback">Guest</strong>')
  avatar.setAttribute('name', 'Fallback name')
  const content = avatar.querySelector('strong')!
  expect(avatar.querySelector('.avatar-fallback')!.textContent).toBe('Guest')
  avatar.setAttribute('color', 'danger')
  expect(avatar.querySelector('strong')).toBe(content)
  avatar.setAttribute('focusable', '')
  expect(avatar.querySelector('.avatar')!.getAttribute('tabindex')).toBe('0')
  avatar.setAttribute('disabled', '')
  expect(avatar.querySelector('.avatar')!.hasAttribute('tabindex')).toBe(false)
  avatar.setAttribute('alt', '')
  expect(avatar.querySelector('.avatar')!.getAttribute('aria-hidden')).toBe('true')
  expect(avatar.querySelector('[role="img"]')).toBeNull()
  content.remove()
  await settle()
  expect(avatar.querySelector('.avatar-name')!.textContent).toBe('FN')
})

it('preserves rich User slots, attached handlers, and focus while updating name and theme', async () => {
  const user = mount<UmUser>('um-user', '<strong slot="name">Ada Lovelace</strong><a slot="description" href="#profile">Profile</a><button>Message</button>')
  const name = user.querySelector('strong')!
  const link = user.querySelector('a')!
  const message = user.querySelector('button')!
  const clicked = vi.fn()
  link.addEventListener('click', clicked)
  link.focus()
  user.setAttribute('avatar-color', 'primary')
  user.setAttribute('description', 'Ignored while rich content exists')
  name.textContent = 'Grace Hopper'
  await settle()
  expect(user.querySelector('.avatar-name')!.textContent).toBe('GH')
  expect(user.querySelector('.user-description')!.textContent).toBe('Profile')
  expect(user.querySelector('a')).toBe(link)
  expect(document.activeElement).toBe(link)
  user.remove()
  document.body.append(user)
  await settle()
  expect(user.querySelector('button')).toBe(message)
  expect(user.querySelector('strong')).toBe(name)
  link.click()
  expect(clicked).toHaveBeenCalledOnce()
  link.remove()
  await settle()
  expect(user.querySelector('.user-description')!.textContent).toBe('Ignored while rich content exists')
})

it('reuses Avatar fallback behavior in User without a duplicate accessible image name', () => {
  const user = mount<UmUser>('um-user')
  user.setAttribute('name', 'Ada Lovelace')
  user.setAttribute('avatar-src', '/missing.png')
  user.querySelector('img')!.dispatchEvent(new Event('error'))
  expect(user.querySelector<HTMLElement>('.avatar-name')!.hidden).toBe(false)
  expect(user.querySelector('.avatar')!.getAttribute('aria-hidden')).toBe('true')
  user.setAttribute('avatar-alt', 'A different portrait')
  expect(user.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('A different portrait')
  user.setAttribute('focusable', '')
  expect(user.querySelector('.user')!.getAttribute('tabindex')).toBe('0')
  user.setAttribute('disabled', '')
  expect(user.querySelector('.user')!.hasAttribute('tabindex')).toBe(false)
})

it('adopts and reroutes dynamic User slots without losing custom avatars or extra content', async () => {
  const user = mount<UmUser>('um-user')
  user.setAttribute('name', 'Default name')
  const custom = document.createElement('span')
  custom.slot = 'avatar'
  custom.textContent = 'Custom avatar'
  user.append(custom)
  await settle()
  expect(user.querySelector<HTMLElement>('.avatar')!.hidden).toBe(true)
  expect(user.querySelector('.user-avatar')!.contains(custom)).toBe(true)
  custom.slot = 'description'
  await settle()
  expect(user.querySelector<HTMLElement>('.avatar')!.hidden).toBe(false)
  expect(user.querySelector('.user-description')!.contains(custom)).toBe(true)
  expect(user.querySelector('.user-name')!.textContent).toBe('Default name')
})

it('limits real custom-element avatars, expands dynamically, and cleans up removed members', async () => {
  const group = mount<UmAvatarGroup>('um-avatar-group', '<um-avatar name="Ada"></um-avatar><um-avatar name="Grace"></um-avatar><um-avatar name="Lin"></um-avatar>')
  group.setAttribute('max', '2')
  const avatars = [...group.querySelectorAll('um-avatar')]
  expect(group.querySelectorAll('[data-avatar-overflow]')).toHaveLength(1)
  expect(group.querySelector('.avatar-count')!.textContent).toBe('+1')
  group.setAttribute('max', '0')
  expect(group.querySelectorAll('[data-avatar-overflow]')).toHaveLength(3)
  group.removeAttribute('max')
  expect(group.querySelectorAll('[data-avatar-overflow]')).toHaveLength(0)
  expect(group.querySelector<HTMLElement>('.avatar-count')!.hidden).toBe(true)
  group.setAttribute('max', '1')
  avatars[2]!.remove()
  await settle()
  expect(avatars[2]!.hasAttribute('data-avatar-overflow')).toBe(false)
  expect(group.querySelector('.avatar-count')!.textContent).toBe('+1')
  group.setAttribute('total', '12')
  expect(group.querySelector('.avatar-count')!.getAttribute('aria-label')).toBe('12 more users')
  const root = group.querySelector('.avatar-group')!
  group.remove()
  document.body.append(group)
  await settle()
  expect(group.querySelector('.avatar-group')).toBe(root)
  expect(group.querySelectorAll('.avatar-group')).toHaveLength(1)
  expect(group.querySelector('um-avatar')).toBe(avatars[0])
})

it('does not report a stale cached request when reconnecting with a new source', () => {
  const avatar = mount<UmAvatar>('um-avatar')
  avatar.setAttribute('src', '/old.png')
  const image = avatar.querySelector('img')!
  avatar.remove()
  Object.defineProperty(image, 'complete', { configurable: true, get: () => image.getAttribute('src') === '/old.png' })
  Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 40 })
  const loaded = vi.fn()
  avatar.addEventListener('um-load', loaded)
  avatar.setAttribute('src', '/new.png')
  document.body.append(avatar)
  expect(loaded).not.toHaveBeenCalled()
  expect(avatar.querySelector('.avatar')!.getAttribute('data-image-state')).toBe('loading')
  expect(image.getAttribute('src')).toBe('/new.png')
})
