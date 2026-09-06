import { afterEach, describe, expect, it, vi } from 'vitest'
import { AvatarImageController, avatarGroupCount, avatarInitials } from '../avatar.js'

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
