import { categories, registry } from '../registry'
import { gettingStartedLabel } from './getting-started'
import { hasPreview } from '../previews'
import { categoryLabel, componentCount, t, translateDescription } from '../i18n'
import { el, clear, statusBadge } from '../ui'

export function renderHome(
  container: HTMLElement,
  onSelect: (slug: string) => void,
) {
  clear(container)

  const stableCount = registry.filter((entry) => entry.status === 'stable').length
  const plannedCount = registry.filter((entry) => entry.status === 'planned').length
  const liveCount = registry.filter((entry) => hasPreview(entry.slug)).length

  const hero = el(
    'section',
    { className: 'home__hero' },
    el('p', { className: 'home__eyebrow' }, t('home.eyebrow')),
    el('h1', { className: 'home__title' }, t('home.title')),
    el('p', { className: 'home__intro' }, t('home.intro')),
    el('div', { className: 'home__actions' },
      el('button', { type: 'button', onClick: () => onSelect('umsystem-workflow') }, t('home.openWorkflow')),
      el('button', { type: 'button', onClick: () => {
        const catalog = container.querySelector<HTMLElement>('#component-catalog')
        catalog?.scrollIntoView({ block: 'start' })
        catalog?.focus({ preventScroll: true })
      } }, t('home.browseComponents')),
    ),
  )

  const stats = el(
    'div',
    { className: 'home__stats' },
    statCard(String(registry.length), t('home.catalog'), 'neutral'),
    statCard(String(liveCount), t('home.liveDemos'), 'neutral'),
    statCard(String(stableCount), t('status.stable'), 'stable'),
    statCard(String(plannedCount), t('status.planned'), 'planned'),
  )

  const quickstart = el('section', { className: 'home__quickstart' },
    el('h2', { className: 'section__title' }, t('home.quickstart')),
    el('div', { className: 'home__quickstart-grid' },
      quickstartItem(t('home.tryTitle'), t('home.tryDescription')),
      quickstartItem(t('home.resizeTitle'), t('home.resizeDescription')),
      quickstartItem(t('home.inspectTitle'), t('home.inspectDescription')),
    ),
  )
  hero.append(el('a', { className: 'getting-started-link', href: '#getting-started' }, gettingStartedLabel()))

  container.append(hero, stats, quickstart)

  const catalog = el('div', { id: 'component-catalog', tabindex: '-1' })
  for (const category of categories) {
    const items = registry.filter((entry) => entry.category === category)
    if (items.length === 0) continue

    const grid = el('div', { className: 'home__grid' })
    for (const item of items) {
      grid.append(el(
        'button',
        { className: 'home__card', type: 'button', onClick: () => onSelect(item.slug) },
        el('div', { className: 'home__card-header' },
          el('span', { className: 'home__card-name' }, item.name),
          statusBadge(item.status),
        ),
        el('p', { className: 'home__card-desc' }, translateDescription(item.description)),
        el('span', { className: 'home__card-availability' }, t(hasPreview(item.slug) ? 'home.liveDemo' : 'home.referenceOnly')),
      ))
    }
    catalog.append(el(
      'section',
      { className: 'home__category' },
      el('div', { className: 'home__category-header' },
        el('h2', { className: 'home__category-title' }, categoryLabel(category)),
        el('span', { className: 'home__category-count' }, componentCount(items.length)),
      ),
      grid,
    ))
  }
  container.append(catalog)
}

function statCard(value: string, label: string, variant: string): HTMLElement {
  return el('div', { className: `home__stat home__stat--${variant}` },
    el('span', { className: 'home__stat-value' }, value),
    el('span', { className: 'home__stat-label' }, label),
  )
}

function quickstartItem(title: string, description: string): HTMLElement {
  return el('div', { className: 'home__quickstart-item' }, el('h3', null, title), el('p', null, description))
}
