import { categories, registry, type ComponentEntry } from '../registry'
import { categoryLabel, t, translateDescription } from '../i18n'
import { el, chevron, clear } from '../ui'

export function renderSidebar(
  container: HTMLElement,
  onSelect: (slug: string) => void,
  initialQuery = '',
) {
  clear(container)
  const searchInput = el('input', {
    className: 'sidebar__search',
    type: 'search',
    placeholder: t('nav.searchPlaceholder'),
    'aria-label': t('nav.search'),
    autocomplete: 'off',
    spellcheck: 'false',
  }) as HTMLInputElement
  searchInput.value = initialQuery

  const listContainer = el('div', { className: 'sidebar__list' })
  const noResults = el('p', { className: 'sidebar__empty', role: 'status' }, t('nav.noResults'))
  noResults.hidden = true
  container.append(el('div', { className: 'sidebar__search-wrap' }, searchInput), listContainer, noResults)

  const categoryGroups: {
    header: HTMLElement
    items: HTMLElement
    components: { entry: ComponentEntry; li: HTMLElement; searchText: string }[]
  }[] = []

  for (const category of categories) {
    const components = registry.filter((entry) => entry.category === category)
    if (components.length === 0) continue
    const itemsContainer = el('div', { className: 'sidebar__items', id: `category-${categoryGroups.length}` })
    const items: { entry: ComponentEntry; li: HTMLElement; searchText: string }[] = []

    for (const entry of components) {
      const statusDot = el('span', { className: `sidebar__dot sidebar__dot--${entry.status}`, 'aria-hidden': 'true' })
      const li = el('a', {
        className: 'sidebar__item',
        href: `#${entry.slug}`,
        onClick(event: Event) {
          event.preventDefault()
          onSelect(entry.slug)
        },
      }, statusDot, entry.name)
      const searchText = [entry.name, entry.slug, entry.description, translateDescription(entry.description), entry.category, categoryLabel(entry.category)].join(' ').toLocaleLowerCase()
      items.push({ entry, li, searchText })
      itemsContainer.append(li)
    }

    const header = el('button', {
      className: 'sidebar__category',
      type: 'button',
      'aria-expanded': 'true',
      'aria-controls': itemsContainer.id,
      onClick() {
        header.classList.toggle('collapsed')
        header.setAttribute('aria-expanded', String(!header.classList.contains('collapsed')))
      },
    }, chevron(), categoryLabel(category), el('span', { className: 'sidebar__count' }, String(components.length)))
    listContainer.append(header, itemsContainer)
    categoryGroups.push({ header, items: itemsContainer, components: items })
  }

  function filter() {
    const query = searchInput.value.toLocaleLowerCase().trim()
    let total = 0
    for (const group of categoryGroups) {
      let visibleCount = 0
      for (const { li, searchText } of group.components) {
        const match = !query || searchText.includes(query)
        li.hidden = !match
        // Keep hidden independent of the stylesheet's flex display declaration.
        li.style.display = match ? '' : 'none'
        if (match) visibleCount++
      }
      group.header.style.display = visibleCount > 0 ? '' : 'none'
      group.items.style.display = visibleCount > 0 ? '' : 'none'
      if (query) {
        group.header.classList.remove('collapsed')
        group.header.setAttribute('aria-expanded', 'true')
      }
      total += visibleCount
    }
    noResults.hidden = total > 0
  }
  searchInput.addEventListener('input', filter)
  filter()

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = ''
      filter()
      searchInput.blur()
    }
  }
  document.addEventListener('keydown', onKeyDown)

  return {
    dispose() {
      document.removeEventListener('keydown', onKeyDown)
    },
    getQuery() {
      return searchInput.value
    },
    focusSearch() {
      searchInput.focus()
    },
    setActive(slug: string | null) {
      for (const group of categoryGroups) {
        for (const { entry, li } of group.components) {
          li.classList.toggle('active', entry.slug === slug)
          if (entry.slug === slug) li.setAttribute('aria-current', 'page')
          else li.removeAttribute('aria-current')
        }
      }
    },
  }
}
