/// <reference types="vite" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/css/button.css', 'utf8')

/** Selectors nested in `.btn-group` whose declarations include the given property. */
function groupSelectors(property: string): string[] {
  const group = css.slice(css.indexOf('.btn-group {'))
  return [...group.matchAll(/&\s*(>[^{&]+)\{([^}]*)\}/g)]
    .filter(match => match[2]!.includes(property))
    .map(match => `.btn-group ${match[1]!.trim()}`)
}

function group(host: string | null) {
  document.body.innerHTML = '<div class="btn-group"></div>'
  for (let index = 0; index < 3; index++) {
    const button = document.createElement('button')
    button.className = 'btn'
    button.dataset.variant = 'bordered'
    if (!host) document.querySelector('.btn-group')!.append(button)
    else {
      const wrapper = document.createElement(host)
      wrapper.append(button)
      document.querySelector('.btn-group')!.append(wrapper)
    }
  }
  return [...document.querySelectorAll('.btn')]
}

describe('button group joins', () => {
  // Adapters differ in what sits between the group and each button.
  it.each([null, 'um-button', 'um-btn'])('squares inner corners when buttons are hosted by %s', (host) => {
    const [first, middle, last] = group(host)
    const matches = (element: Element | undefined, property: string) =>
      groupSelectors(property).some(selector => element!.matches(selector))

    expect(matches(first, 'border-start-end-radius')).toBe(true)
    expect(matches(middle, 'border-radius: 0')).toBe(true)
    expect(matches(last, 'border-start-start-radius')).toBe(true)
  })
})
