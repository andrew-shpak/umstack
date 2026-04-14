import { categories, registry } from '../registry'
import { el, clear, statusBadge } from '../ui'

export function renderHome(
  container: HTMLElement,
  onSelect: (slug: string) => void,
) {
  clear(container)

  let stableCount = registry.filter((c) => c.status === 'stable').length
  let betaCount = registry.filter((c) => c.status === 'beta').length
  let plannedCount = registry.filter((c) => c.status === 'planned').length

  // Hero
  let hero = el(
    'div',
    { className: 'home__hero' },
    el('h1', { className: 'home__title' }, 'library'),
    el(
      'p',
      { className: 'home__subtitle' },
      `${registry.length} components for Remix 3`,
    ),
  )

  // Stats
  let stats = el(
    'div',
    { className: 'home__stats' },
    statCard(String(stableCount), 'Stable', 'stable'),
    statCard(String(betaCount), 'Beta', 'beta'),
    statCard(String(plannedCount), 'Planned', 'planned'),
    statCard(String(categories.length), 'Categories', 'neutral'),
  )

  container.append(hero, stats)

  // Category grids
  for (let cat of categories) {
    let items = registry.filter((c) => c.category === cat)
    if (items.length === 0) continue

    let grid = el('div', { className: 'home__grid' })
    for (let item of items) {
      let card = el(
        'button',
        {
          className: 'home__card',
          onClick() {
            onSelect(item.slug)
          },
        },
        el(
          'div',
          { className: 'home__card-header' },
          el('span', { className: 'home__card-name' }, item.name),
          statusBadge(item.status),
        ),
        el('p', { className: 'home__card-desc' }, item.description),
      )
      grid.appendChild(card)
    }

    let section = el(
      'section',
      { className: 'home__category' },
      el(
        'div',
        { className: 'home__category-header' },
        el('h2', { className: 'home__category-title' }, cat),
        el('span', { className: 'home__category-count' }, `${items.length} components`),
      ),
      grid,
    )
    container.appendChild(section)
  }
}

function statCard(value: string, label: string, variant: string): HTMLElement {
  return el(
    'div',
    { className: `home__stat home__stat--${variant}` },
    el('span', { className: 'home__stat-value' }, value),
    el('span', { className: 'home__stat-label' }, label),
  )
}
