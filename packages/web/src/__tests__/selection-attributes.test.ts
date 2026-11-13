import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { parseStringArray, readStringArrayAttribute } from '../elements/attributes.js'
import { UmAccordion } from '../elements/um-accordion.js'
import { UmCheckboxGroup } from '../elements/um-checkbox-group.js'
import { UmListbox } from '../elements/um-listbox.js'
import { UmMenu } from '../elements/um-menu.js'
import { UmMultiAutocomplete } from '../elements/um-multi-autocomplete.js'

beforeAll(() => {
  for (const [name, constructor] of Object.entries({
    'um-accordion': UmAccordion,
    'um-checkbox-group': UmCheckboxGroup,
    'um-listbox': UmListbox,
    'um-menu': UmMenu,
    'um-multi-autocomplete': UmMultiAutocomplete,
  })) {
    if (!customElements.get(name)) customElements.define(name, constructor)
  }
})
afterEach(() => document.body.replaceChildren())

describe('selection attributes', () => {
  it('keeps missing, invalid, and explicit empty attributes distinct', () => {
    const element = document.createElement('div')
    expect(readStringArrayAttribute(element, 'value')).toBeUndefined()
    for (const value of ['', '{', 'null', '{}', '42', '"a"', '[]']) {
      element.setAttribute('value', value)
      expect(readStringArrayAttribute(element, 'value')).toEqual([])
    }
    expect(parseStringArray('["b", 1, null, "a", "b", {"value":"c"}, ""]'))
      .toEqual(['b', 'a', 'b', ''])
  })

  it.each(['um-accordion', 'um-listbox', 'um-menu', 'um-checkbox-group', 'um-multi-autocomplete'])(
    '%s uses defaults only when the selection attribute is absent', tag => {
      const element = document.createElement(tag) as UmAccordion | UmListbox | UmMenu | UmCheckboxGroup | UmMultiAutocomplete
      const isGroup = tag === 'um-checkbox-group'
      const valueAttribute = isGroup ? 'value' : 'selected-keys'
      const defaultAttribute = isGroup ? 'default-value' : 'default-selected-keys'
      const selection = () => element instanceof UmCheckboxGroup ? element.value : element.selectedKeys
      element.setAttribute(defaultAttribute, '["default"]')
      expect(selection()).toEqual(['default'])
      element.setAttribute(valueAttribute, '["b", 3, "a", null]')
      expect(selection()).toEqual(['b', 'a'])
      element.setAttribute(valueAttribute, '{malformed')
      expect(selection()).toEqual([])
      element.removeAttribute(valueAttribute)
      // Collections and groups explicitly clear once an owned attribute is removed.
      expect(selection()).toEqual(isGroup || tag === 'um-listbox' || tag === 'um-menu' ? [] : ['default'])
    },
  )

  it('refreshes rendered and callback selection for large multi-select lists', () => {
    const element = document.createElement('um-multi-autocomplete') as UmMultiAutocomplete
    element.items = Array.from({ length: 80 }, (_, index) => ({ value: String(index), label: `Item ${index}` }))
    element.setAttribute('virtualized', 'false')
    element.setAttribute('selected-keys', JSON.stringify(['0', '40', '79']))
    const renderItem = vi.fn((item: { value: string; label: string }, selected: boolean) => `${item.label}: ${selected}`)
    element.renderItem = renderItem
    document.body.append(element)
    const selectedValues = () => [...element.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]')]
      .map(option => option.dataset.optionKey)
    expect(selectedValues()).toEqual(['0', '40', '79'])
    expect(renderItem).toHaveBeenCalledTimes(80)
    expect(renderItem).toHaveBeenCalledWith(expect.objectContaining({ value: '79' }), true)
    element.selectedKeys = ['1', '78']
    expect(selectedValues()).toEqual(['1', '78'])
    expect(element.querySelector('[data-option-key="79"]')?.textContent).toBe('Item 79: false')
    expect(element.querySelector('[data-option-key="78"]')?.textContent).toBe('Item 78: true')
  })
})
