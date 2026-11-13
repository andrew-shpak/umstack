import type { ComponentEntry } from '../registry'
import { el, clear, statusBadge, categoryTag } from '../ui'
import { renderPreview, hasPreview, disposePreview } from '../previews'
import { t, translateDescription } from '../i18n'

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
    el('p', { className: 'page__description' }, translateDescription(entry.description)),
  )
  container.appendChild(header)

  // Preview section
  if (hasPreview(entry.slug)) {
    let previewMount = el('div', { className: 'preview__mount' })
    let viewport = el('div', { className: 'preview__viewport' }, previewMount)
    let feedback = el('p', { className: 'preview__feedback', role: 'status' })
    let widthSelect = el(
      'select',
      {
        className: 'preview__select',
        id: 'preview-width',
        'aria-describedby': 'preview-width-hint',
        onChange(event: Event) {
          let value = (event.currentTarget as HTMLSelectElement).value
          viewport.style.maxWidth = value === 'full' ? '100%' : `${value}px`
        },
      },
      el('option', { value: 'full' }, t('preview.full')),
      el('option', { value: '768' }, t('preview.tablet')),
      el('option', { value: '375' }, t('preview.mobile')),
    )
    let toolbar = el(
      'div',
      { className: 'preview__toolbar' },
      el('label', { className: 'preview__control', for: 'preview-width' }, t('preview.width'), widthSelect),
      el(
        'button',
        {
          className: 'preview__reset',
          type: 'button',
          onClick() {
            // Release framework roots and global listeners before removing their DOM.
            disposePreview()
            clear(previewMount)
            renderPreview(entry.slug, previewMount)
            feedback.textContent = t('preview.resetDone')
          },
        },
        t('preview.reset'),
      ),
    )
    let previewSection = el(
      'section',
      { className: 'page__section' },
      el('h2', { className: 'section__title' }, t('preview.title')),
      toolbar,
      el('p', { className: 'preview__hint', id: 'preview-width-hint' }, t('preview.widthHint')),
      el('div', { className: 'preview__container' }, viewport),
      feedback,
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
        el('p', { className: 'planned__text' }, t('page.planned')),
      ),
    )
    container.appendChild(planned)
  } else {
    container.appendChild(el('p', { className: 'planned__text' }, t('page.previewUnavailable')))
  }

  // Code example
  if (entry.example) {
    let code = el('code', null, entry.example)
    let pre = el('pre', { className: 'code__block', tabindex: '0', 'aria-label': t('page.codeExample', { name: entry.name }) }, code)
    let codeSection = el(
      'section',
      { className: 'page__section' },
      el('h2', { className: 'section__title' }, t('page.example')),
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
        el('th', { scope: 'col' }, t('page.prop')),
        el('th', { scope: 'col' }, t('page.type')),
        el('th', { scope: 'col' }, t('page.default')),
        el('th', { scope: 'col' }, t('page.description')),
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
          el('td', null, translateDescription(prop.description)),
        ),
      )
    }

    let table = el('table', { className: 'props__table' }, thead, tbody)
    let propsSection = el(
      'section',
      { className: 'page__section' },
      el('h2', { className: 'section__title' }, t('page.props')),
      el('div', { className: 'props__wrapper', tabindex: '0', role: 'region', 'aria-label': t('page.properties', { name: entry.name }) }, table),
    )
    container.appendChild(propsSection)
  }
}
