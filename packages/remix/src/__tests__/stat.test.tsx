import { createRoot, on, ref } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Stat } from '../stat.js'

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

describe('Stat', () => {
  it('associates each stat group with its own label and preserves a zero value', () => {
    const container = mount(<div><Stat label="Students" value={0} /><Stat label="Teachers" value={8} description="Active this term" /></div>)
    const stats = [...container.querySelectorAll<HTMLElement>('.stat')]
    const labels = [...container.querySelectorAll('dt')]
    expect(stats.map((stat) => stat.getAttribute('role'))).toEqual(['group', 'group'])
    expect(stats.map((stat) => stat.getAttribute('aria-labelledby'))).toEqual(labels.map((label) => label.id))
    expect(labels[0]!.id).not.toBe(labels[1]!.id)
    expect(container.querySelector('dd')!.textContent).toBe('0')
    expect(stats[0]!.hasAttribute('aria-describedby')).toBe(false)
    expect(stats[1]!.getAttribute('aria-describedby')).toBe(container.querySelector('.stat-description')!.id)
    expect(stats[0]!.dataset.variant).toBe('card')
    expect(stats[0]!.dataset.tone).toBe('default')
  })

  it('updates rich metric content and clears optional elements and accessible descriptions', () => {
    const container = mount(<Stat label={<strong>Students</strong>} value={240} icon={<svg><path d="M0 0" /></svg>} description="Enrollment" trend="12% this term" direction="up"><a href="/students">View students</a></Stat>)
    const stat = container.querySelector<HTMLElement>('.stat')!
    const label = container.querySelector('.stat-label')!
    const describedBy = stat.getAttribute('aria-describedby')!.split(' ')
    expect(describedBy).toEqual([container.querySelector('.stat-description')!.id, container.querySelector('.stat-trend')!.id])
    expect(container.querySelector('.stat-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.stat-trend-symbol')!.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.stat-trend-direction')!.textContent).toBe('Increasing: ')

    root.render(<Stat label="Departments" value={12} />)
    root.flush()
    expect(container.querySelector('.stat')).toBe(stat)
    expect(container.querySelector('.stat-label')).toBe(label)
    expect(label.textContent).toBe('Departments')
    expect(container.querySelector('.stat-value')!.textContent).toBe('12')
    expect(stat.hasAttribute('aria-describedby')).toBe(false)
    expect(container.querySelector('.stat-description')).toBeNull()
    expect(container.querySelector('.stat-trend')).toBeNull()
    expect(container.querySelector('.stat-icon')).toBeNull()
    expect(container.querySelector('.stat-extra')).toBeNull()
  })

  it('updates trend direction without inferring whether an increase is positive', () => {
    const container = mount(<Stat label="Open issues" value={12} trend="3 this week" direction="up" setup={{ tone: 'danger' }} />)
    expect(container.querySelector<HTMLElement>('.stat')!.dataset.tone).toBe('danger')
    root.render(<Stat label="Open issues" value={9} trend="3 this week" direction="down" setup={{ tone: 'danger' }} />)
    root.flush()
    const trend = container.querySelector<HTMLElement>('.stat-trend')!
    expect(trend.dataset.direction).toBe('down')
    expect(container.querySelector('.stat-trend-symbol')!.textContent).toBe('↓')
    expect(container.querySelector('.stat-trend-direction')!.textContent).toBe('Decreasing: ')
    root.render(<Stat label="Open issues" value={9} trend="No changes" setup={{ tone: 'danger' }} />)
    root.flush()
    expect(trend.hasAttribute('data-direction')).toBe(false)
    expect(container.querySelector('.stat-trend-symbol')).toBeNull()
    expect(container.querySelector('.stat-trend-direction')).toBeNull()
  })

  it.each(['card', 'metric', 'panel'] as const)('provides the %s surface and explicit animation preference', (variant) => {
    const container = mount(<Stat label="Faculties" value={4} setup={{ variant, tone: 'blue', accentValue: true, disableAnimation: true }} />)
    const stat = container.querySelector<HTMLElement>('.stat')!
    expect(stat.dataset.variant).toBe(variant)
    expect(stat.dataset.tone).toBe('blue')
    expect(stat.hasAttribute('data-accent-value')).toBe(true)
    expect(stat.hasAttribute('data-disable-animation')).toBe(true)
  })

  it('forwards caller mixins and exposes their normal disposal lifetime', () => {
    const click = vi.fn()
    const disposed = vi.fn()
    const container = mount(<Stat label="Departments" value={3} class="dashboard-stat" mix={[on('click', click), ref((_element, signal) => signal.addEventListener('abort', disposed))]} />)
    const stat = container.querySelector<HTMLElement>('.stat')!
    expect(stat.classList.contains('dashboard-stat')).toBe(true)
    stat.click()
    expect(click).toHaveBeenCalledOnce()
    root.dispose()
    expect(disposed).toHaveBeenCalledOnce()
  })

  it('renders string content as text instead of interpreting markup', () => {
    const container = mount(<Stat label={'<img src=x onerror="alert(1)">'} value="<script>bad()</script>" description="<b>description</b>" trend="<i>trend</i>" />)
    expect(container.querySelector('img, script, b, i')).toBeNull()
    expect(container.querySelector('.stat-label')!.textContent).toContain('<img')
    expect(container.querySelector('.stat-value')!.textContent).toBe('<script>bad()</script>')
  })
})
