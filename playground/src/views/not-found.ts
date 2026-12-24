import { registry } from '../registry'
import { catalogUk, categoryNamesUk } from '../catalog-uk'
import { categoryLabel, t, translateDescription } from '../i18n'
import { clear, el, statusBadge } from '../ui'
import { buildSearchIndex, suggestSimilarComponents } from '../shell-search'
import './not-found.css'

const searchIndex = buildSearchIndex(registry, catalogUk, categoryNamesUk)

export interface NotFoundOptions {
  slug: string
  onOpenSearch: (initialQuery?: string) => void
}

export function renderNotFound(container: HTMLElement, options: NotFoundOptions) {
  clear(container)
  const suggestions = suggestSimilarComponents(searchIndex, options.slug, 4)

  const header = el(
    'header',
    { className: 'not-found__header' },
    el('p', { className: 'not-found__eyebrow' }, t('notFound.eyebrow')),
    el('h1', { className: 'not-found__title' }, t('notFound.title')),
    el('p', { className: 'not-found__description' }, t('notFound.description')),
    el('p', { className: 'not-found__slug-wrap' }, el('code', { className: 'not-found__slug' }, `#${options.slug}`)),
    el(
      'div',
      { className: 'not-found__actions' },
      el('a', { className: 'not-found__primary', href: '#' }, t('notFound.backHome')),
      el(
        'button',
        {
          type: 'button',
          className: 'not-found__secondary',
          onClick() {
            options.onOpenSearch(options.slug.replace(/[-_]+/g, ' '))
          },
        },
        t('notFound.openSearch'),
      ),
    ),
  )

  const wrapper = el('section', { className: 'not-found' }, header)

  if (suggestions.length > 0) {
    const grid = el('div', { className: 'not-found__grid' })
    for (const item of suggestions) {
      grid.append(
        el(
          'a',
          { className: 'home__card', href: `#${item.slug}` },
          el(
            'div',
            { className: 'home__card-header' },
            el('span', { className: 'home__card-name' }, item.name),
            statusBadge(item.status),
          ),
          el('p', { className: 'home__card-desc' }, translateDescription(item.description)),
          el('span', { className: 'home__card-availability' }, categoryLabel(item.category)),
        ),
      )
    }

    wrapper.append(
      el(
        'div',
        { className: 'not-found__suggestions' },
        el('h2', { className: 'section__title' }, t('notFound.suggestions')),
        grid,
      ),
    )
  }

  container.append(wrapper)
}
