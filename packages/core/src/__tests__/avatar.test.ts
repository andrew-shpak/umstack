import { afterEach, describe, expect, it, vi } from 'vitest'
import { AvatarGroupController, AvatarImageController, avatarGroupCount, avatarInitials } from '../avatar.js'

afterEach(() => document.body.replaceChildren())

describe('avatar initials', () => {
  it.each([
    ['  Ada   Lovelace  ', 'AL'], ['mary-jane.smith', 'MJ'], ['Élodie René', 'ÉR'],
    ['e\u0301lodie smith', 'E\u0301S'], ['👩🏽‍💻 developer', '👩🏽‍💻D'], ['', ''],
  ])('keeps graphemes from %s', (name, expected) => expect(avatarInitials(name)).toBe(expected))
})

it('normalizes avatar group limits and explicit remaining counts', () => {
  expect(avatarGroupCount(5)).toEqual({ visible: 5, remaining: 0 })
  expect(avatarGroupCount(5, { max: 3 })).toEqual({ visible: 3, remaining: 2 })
  expect(avatarGroupCount(5, { max: 0 })).toEqual({ visible: 0, remaining: 5 })
  expect(avatarGroupCount(5, { max: -2 })).toEqual({ visible: 0, remaining: 5 })
  expect(avatarGroupCount(5, { max: 2.8, total: 40 })).toEqual({ visible: 2, remaining: 40 })
  expect(avatarGroupCount(5, { max: NaN, total: -2 })).toEqual({ visible: 5, remaining: 0 })
})

it('retains an image request across updates, uses current callbacks, and removes listeners on abort', () => {
  const image = document.createElement('img')
  const controller = new AvatarImageController(image)
  const events = new AbortController()
  controller.connect(events.signal)
  const first = vi.fn()
  const latest = vi.fn()
  controller.update({ src: '/first.png', onLoad: first })
  const setAttribute = vi.spyOn(image, 'setAttribute')
  controller.update({ src: '/first.png', onLoad: latest })
  expect(setAttribute).not.toHaveBeenCalled()
  image.dispatchEvent(new Event('load'))
  image.dispatchEvent(new Event('load'))
  expect(controller.status).toBe('loaded')
  expect(latest).toHaveBeenCalledOnce()
  expect(first).not.toHaveBeenCalled()
  const error = vi.fn()
  controller.update({ src: '/second.png', onError: error })
  expect(image.hidden).toBe(true)
  expect(controller.status).toBe('loading')
  events.abort()
  image.dispatchEvent(new Event('error'))
  expect(error).not.toHaveBeenCalled()
})

it('recognizes a cached image, recovers from failure, and clears removed sources', () => {
  const image = document.createElement('img')
  image.src = '/cached.png'
  Object.defineProperty(image, 'complete', { configurable: true, value: true })
  Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 40 })
  const controller = new AvatarImageController(image)
  const events = new AbortController()
  controller.connect(events.signal)
  const loaded = vi.fn()
  controller.update({ src: '/cached.png', onLoad: loaded })
  expect(controller.status).toBe('loaded')
  expect(loaded).toHaveBeenCalledOnce()
  Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 0 })
  const failed = vi.fn()
  controller.update({ src: '/broken.png', onError: failed })
  expect(controller.status).toBe('error')
  expect(failed).toHaveBeenCalledOnce()
  Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 40 })
  controller.update({ src: '/recovered.png' })
  expect(controller.status).toBe('loaded')
  controller.update({})
  expect(controller.status).toBe('empty')
  expect(image.hasAttribute('src')).toBe(false)
  expect(image.hidden).toBe(true)
  events.abort()
})

it('manages overflow attributes, count labels, mutations, and cleanup in AvatarGroupController', async () => {
  const root = document.createElement('div')
  const count = document.createElement('span')
  const makeAvatar = (name: string) => {
    const avatar = document.createElement('span')
    avatar.className = 'avatar'
    avatar.textContent = name
    return avatar
  }
  const ignored = document.createElement('span')
  ignored.textContent = 'separator'
  const a = makeAvatar('A')
  const b = makeAvatar('B')
  const c = makeAvatar('C')
  root.append(a, ignored, b, c, count)
  document.body.append(root)

  const controller = new AvatarGroupController(root, count)
  const abort = new AbortController()
  controller.connect(abort.signal)
  controller.update({ max: 2 })

  expect(a.hasAttribute('data-avatar-overflow')).toBe(false)
  expect(b.hasAttribute('data-avatar-overflow')).toBe(false)
  expect(c.hasAttribute('data-avatar-overflow')).toBe(true)
  expect(ignored.hasAttribute('data-avatar-overflow')).toBe(false)
  expect(count.hidden).toBe(false)
  expect(count.textContent).toBe('+1')
  expect(count.getAttribute('aria-label')).toBe('1 more user')

  const d = makeAvatar('D')
  root.insertBefore(d, count)
  await Promise.resolve()
  expect(d.hasAttribute('data-avatar-overflow')).toBe(true)
  expect(count.textContent).toBe('+2')
  expect(count.getAttribute('aria-label')).toBe('2 more users')

  c.remove()
  await Promise.resolve()
  expect(c.hasAttribute('data-avatar-overflow')).toBe(false)
  expect(count.textContent).toBe('+1')

  controller.update({ max: 2, total: 10, countLabel: n => `${n} teammates` })
  expect(count.textContent).toBe('+10')
  expect(count.getAttribute('aria-label')).toBe('10 teammates')

  abort.abort()
  expect(d.hasAttribute('data-avatar-overflow')).toBe(false)
})
