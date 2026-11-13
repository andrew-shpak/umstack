import { categoryLabel, t } from './i18n'

/** Minimal DOM helper — avoids innerHTML entirely. */
export function el(
  tag: string,
  props?: Record<string, any> | null,
  ...children: (string | Node | null | undefined | false)[]
): HTMLElement {
  let element = document.createElement(tag)
  if (props) {
    for (let [key, value] of Object.entries(props)) {
      if (value == null) continue
      if (key === 'className') element.className = value
      else if (key === 'style' && typeof value === 'object')
        Object.assign(element.style, value)
      else if (key.startsWith('on') && typeof value === 'function')
        element.addEventListener(key.slice(2).toLowerCase(), value)
      else element.setAttribute(key, String(value))
    }
  }
  for (let child of children) {
    if (child == null || child === false) continue
    element.append(typeof child === 'string' ? document.createTextNode(child) : child)
  }
  return element
}

export function clear(container: HTMLElement) {
  container.replaceChildren()
}

export function statusBadge(status: 'stable' | 'beta' | 'planned'): HTMLElement {
  return el('span', { className: `status-badge status-badge--${status}` }, t(`status.${status}`))
}

export function categoryTag(category: string): HTMLElement {
  return el('span', { className: 'category-tag' }, categoryLabel(category))
}

/** SVG chevron icon for sidebar categories. */
export function chevron(): HTMLElement {
  let svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '16')
  svg.setAttribute('height', '16')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('class', 'chevron')
  let path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', 'M6 4l4 4-4 4')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', '1.5')
  path.setAttribute('stroke-linecap', 'round')
  path.setAttribute('stroke-linejoin', 'round')
  svg.appendChild(path)
  return svg as unknown as HTMLElement
}
