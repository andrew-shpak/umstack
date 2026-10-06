import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmStat } from '../elements/um-stat.js'

beforeAll(() => { if (!customElements.get('um-stat')) customElements.define('um-stat', UmStat) })
afterEach(() => { document.body.replaceChildren() })

function mount(attributes: Record<string, string> = {}) {
  const element = document.createElement('um-stat') as UmStat
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  document.body.append(element)
  return element
}
function settle() { return new Promise<void>((resolve) => setTimeout(resolve, 0)) }

describe('UmStat', () => {
  it('labels separate stat groups with stable, unique definition terms', () => {
    const first = mount({ label: 'Students', value: '0' })
    const second = mount({ label: 'Teachers', value: '14' })
    const label = first.querySelector('dt')!
    const stat = first.querySelector<HTMLElement>('.stat')!
    expect(stat.getAttribute('role')).toBe('group')
    expect(stat.getAttribute('aria-labelledby')).toBe(label.id)
    expect(label.id).not.toBe(second.querySelector('dt')!.id)
    expect(first.querySelector('dd')!.textContent).toBe('0')
    expect(stat.dataset.variant).toBe('card')
    expect(stat.dataset.tone).toBe('default')
    expect(stat.hasAttribute('aria-describedby')).toBe(false)
    expect(first.querySelector<HTMLElement>('.stat-description')!.hidden).toBe(true)
    expect(first.querySelector<HTMLElement>('.stat-trend')!.hidden).toBe(true)
    expect(first.querySelector<HTMLElement>('.stat-icon')!.hidden).toBe(true)
  })

  it('patches metric attributes and removes obsolete accessible descriptions', () => {
    const element = mount({ label: 'Students', value: '12', description: 'Enrollment', trend: '2 this month', direction: 'up' })
    const stat = element.querySelector<HTMLElement>('.stat')!
    expect(stat.getAttribute('aria-describedby')).toBe(`${element.querySelector('.stat-description')!.id} ${element.querySelector('.stat-trend')!.id}`)
    element.setAttribute('label', 'Departments')
    element.setAttribute('value', '8')
    element.removeAttribute('description')
    element.removeAttribute('trend')
    expect(element.querySelector('.stat')).toBe(stat)
    expect(element.querySelector('.stat-label')!.textContent).toBe('Departments')
    expect(element.querySelector('.stat-value')!.textContent).toBe('8')
    expect(stat.hasAttribute('aria-describedby')).toBe(false)
    expect(element.querySelector<HTMLElement>('.stat-description')!.hidden).toBe(true)
    expect(element.querySelector<HTMLElement>('.stat-trend')!.hidden).toBe(true)
  })

  it('renders untrusted attribute content as plain text', () => {
    const element = mount({ label: '<img src=x onerror="bad()">', value: '<script>bad()</script>', description: '<b>test</b>', trend: '<i>5%</i>' })
    expect(element.querySelector('img, script, b, i')).toBeNull()
    expect(element.querySelector('.stat-label')!.textContent).toContain('<img')
    expect(element.querySelector('.stat-value')!.textContent).toBe('<script>bad()</script>')
    expect(element.querySelector('.stat-description')!.textContent).toBe('<b>test</b>')
  })

  it('preserves named slot identity, listeners, and content while patching attributes', () => {
    const element = document.createElement('um-stat') as UmStat
    const label = document.createElement('strong')
    label.slot = 'label'
    label.textContent = 'Rich label'
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.setAttribute('slot', 'icon')
    const action = document.createElement('button')
    action.textContent = 'View details'
    const click = vi.fn()
    action.addEventListener('click', click)
    element.append(label, icon, action)
    element.setAttribute('label', 'Fallback')
    document.body.append(element)
    element.setAttribute('value', '31')
    element.setAttribute('label', 'Changed fallback')
    element.setAttribute('tone', 'success')
    expect(element.querySelector('.stat-label')!.textContent).toBe('Rich label')
    expect(element.querySelector('.stat-label strong')).toBe(label)
    expect(element.querySelector('.stat-icon svg')).toBe(icon)
    expect(element.querySelector<HTMLElement>('.stat-icon')!.hidden).toBe(false)
    expect(element.querySelector('.stat-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(element.querySelector('.stat-extra button')).toBe(action)
    action.click()
    expect(click).toHaveBeenCalledOnce()
  })

  it('moves changed and newly added slots and restores the attribute fallback when a slot is removed', async () => {
    const element = mount({ label: 'Fallback label', value: 'Fallback value', description: 'Fallback description' })
    const rich = document.createElement('strong')
    rich.slot = 'value'
    rich.textContent = '42'
    element.append(rich)
    await settle()
    expect(element.querySelector('.stat-value')!.textContent).toBe('42')
    rich.slot = 'description'
    await settle()
    expect(element.querySelector('.stat-value')!.textContent).toBe('Fallback value')
    expect(element.querySelector('.stat-description')!.textContent).toBe('42')
    rich.remove()
    await settle()
    expect(element.querySelector('.stat-description')!.textContent).toBe('Fallback description')
  })

  it('supports rich descriptions and trend directions without overwriting slotted elements', async () => {
    const element = mount({ label: 'Open issues', value: '12', direction: 'down', tone: 'danger' })
    const trend = document.createElement('em')
    trend.slot = 'trend'
    trend.textContent = '3 this week'
    element.append(trend)
    await settle()
    expect(element.querySelector<HTMLElement>('.stat-trend')!.hidden).toBe(false)
    expect(element.querySelector('.stat-trend em')).toBe(trend)
    expect(element.querySelector('.stat-trend-symbol')!.textContent).toBe('↓')
    expect(element.querySelector('.stat-trend-direction')!.textContent).toBe('Decreasing: ')
    element.setAttribute('direction', 'neutral')
    expect(element.querySelector('.stat-trend-symbol')!.textContent).toBe('→')
    element.setAttribute('direction', 'toString')
    expect(element.querySelector('.stat-trend-symbol')!.textContent).toBe('')
    expect(element.querySelector('.stat-trend-direction')!.textContent).toBe('')
    expect(element.querySelector<HTMLElement>('.stat-trend')!.hasAttribute('data-direction')).toBe(false)
    expect(element.querySelector('.stat-trend em')).toBe(trend)
  })

  it('reconnects the same tree and reconciles attributes and children edited while detached', async () => {
    const element = mount({ label: 'Students', value: '12' })
    const stat = element.querySelector('.stat')!
    const labelId = element.querySelector('.stat-label')!.id
    element.remove()
    element.setAttribute('value', '32')
    const icon = document.createElement('span')
    icon.slot = 'icon'
    icon.textContent = '★'
    element.append(icon)
    document.body.append(element)
    await settle()
    expect(element.querySelector('.stat')).toBe(stat)
    expect(element.querySelectorAll('.stat')).toHaveLength(1)
    expect(element.querySelector('.stat-label')!.id).toBe(labelId)
    expect(element.querySelector('.stat-value')!.textContent).toBe('32')
    expect(element.querySelector('.stat-icon span')).toBe(icon)
    element.remove()
    document.body.append(element)
    expect(element.querySelectorAll('.stat')).toHaveLength(1)
    expect(element.querySelector('.stat-icon span')).toBe(icon)
  })

  it('updates and clears variant, tone, accent, and animation attributes', () => {
    const element = mount({ label: 'Units', value: '4', variant: 'panel', tone: 'purple', 'accent-value': '', 'disable-animation': '' })
    const stat = element.querySelector<HTMLElement>('.stat')!
    expect(stat.dataset.variant).toBe('panel')
    expect(stat.dataset.tone).toBe('purple')
    expect(stat.hasAttribute('data-accent-value')).toBe(true)
    expect(stat.hasAttribute('data-disable-animation')).toBe(true)
    element.setAttribute('variant', 'metric')
    expect(stat.dataset.variant).toBe('metric')
    for (const attribute of ['variant', 'tone', 'accent-value', 'disable-animation']) element.removeAttribute(attribute)
    expect(stat.dataset.variant).toBe('card')
    expect(stat.dataset.tone).toBe('default')
    expect(stat.hasAttribute('data-accent-value')).toBe(false)
    expect(stat.hasAttribute('data-disable-animation')).toBe(false)
  })
})
