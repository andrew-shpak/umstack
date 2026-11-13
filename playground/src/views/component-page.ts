import type { ComponentEntry } from '../registry'
import { el, clear, statusBadge, categoryTag } from '../ui'
import { renderPreview, hasPreview } from '../previews'

export function renderComponentPage(container: HTMLElement, entry: ComponentEntry) {
  clear(container)

  // Header
  let header = el(
    'div',
    { className: 'page__header' },
    el(
      'div',
      { className: 'page__header-top' },
      categoryTag(entry.category),
      statusBadge(entry.status),
    ),
    el('h1', { className: 'page__title' }, entry.name),
    el('p', { className: 'page__description' }, entry.description),
  )
  container.appendChild(header)

  // Preview section
  if (hasPreview(entry.slug)) {
    let previewMount = el('div', { className: 'preview__mount' })
    let previewSection = el(
      'section',
      { className: 'page__section' },
      el('h2', { className: 'section__title' }, 'Preview'),
      el('div', { className: 'preview__container' }, previewMount),
    )
    container.appendChild(previewSection)
    renderPreview(entry.slug, previewMount)
  } else if (entry.status === 'planned') {
    let planned = el(
      'section',
      { className: 'page__section' },
      el(
        'div',
        { className: 'planned__card' },
        el('div', { className: 'planned__icon' }, '\u25CB'),
        el('p', { className: 'planned__text' }, 'This component is on the roadmap.'),
      ),
    )
    container.appendChild(planned)
  }

  // Code example
  if (entry.example) {
    let code = el('code', null, entry.example)
    let pre = el('pre', { className: 'code__block', tabindex: '0', 'aria-label': `${entry.name} code example` }, code)
    let codeSection = el(
      'section',
      { className: 'page__section' },
      el('h2', { className: 'section__title' }, 'Example'),
      pre,
    )
    container.appendChild(codeSection)
  }

  // Props table
  if (entry.props && entry.props.length > 0) {
    let thead = el(
      'thead',
      null,
      el(
        'tr',
        null,
        el('th', null, 'Prop'),
        el('th', null, 'Type'),
        el('th', null, 'Default'),
        el('th', null, 'Description'),
      ),
    )

    let tbody = el('tbody')
    for (let prop of entry.props) {
      tbody.appendChild(
        el(
          'tr',
          null,
          el('td', null, el('code', { className: 'prop__name' }, prop.name)),
          el('td', null, el('code', { className: 'prop__type' }, prop.type)),
          el('td', { className: 'prop__default' }, prop.default ?? '\u2014'),
          el('td', null, prop.description),
        ),
      )
    }

    let table = el('table', { className: 'props__table' }, thead, tbody)
    let propsSection = el(
      'section',
      { className: 'page__section' },
      el('h2', { className: 'section__title' }, 'Props'),
      el('div', { className: 'props__wrapper', tabindex: '0', role: 'region', 'aria-label': `${entry.name} properties` }, table),
    )
    container.appendChild(propsSection)
  }
}
