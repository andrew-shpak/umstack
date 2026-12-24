import { registry, type ComponentEntry } from '../registry'
import { catalogUk, categoryNamesUk } from '../catalog-uk'
import { categoryLabel, componentCount, t, translateDescription } from '../i18n'
import { el } from '../ui'
import { buildSearchIndex, searchComponents, type SearchMatch } from '../shell-search'
import './search-dialog.css'

export interface SearchDialogOptions {
  onSelect: (slug: string) => void
  fallbackFocus?: () => HTMLElement | null
}

export interface SearchDialogHandle {
  open: (initialQuery?: string) => void
  close: () => void
  isOpen: () => boolean
  updateLocale: () => void
  dispose: () => void
}

const POPULAR_SLUGS = ['button', 'input', 'select', 'modal', 'table', 'tabs'] as const

function searchIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '18')
  svg.setAttribute('height', '18')
  svg.setAttribute('viewBox', '0 0 20 20')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', 'search-dialog__icon')
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  circle.setAttribute('cx', '9')
  circle.setAttribute('cy', '9')
  circle.setAttribute('r', '5.75')
  circle.setAttribute('stroke', 'currentColor')
  circle.setAttribute('stroke-width', '1.6')
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  line.setAttribute('d', 'M13.4 13.4L17 17')
  line.setAttribute('stroke', 'currentColor')
  line.setAttribute('stroke-width', '1.6')
  line.setAttribute('stroke-linecap', 'round')
  svg.append(circle, line)
  return svg
}

export function createSearchDialog(options: SearchDialogOptions): SearchDialogHandle {
  const index = buildSearchIndex(registry, catalogUk, categoryNamesUk)
  const popularEntries = POPULAR_SLUGS
    .map((slug) => registry.find((entry) => entry.slug === slug))
    .filter((entry): entry is ComponentEntry => entry !== undefined)

  const titleEl = el('h2', { id: 'search-dialog-title', className: 'sr-only' }, t('search.dialogTitle'))
  const inputEl = el('input', {
    id: 'search-dialog-input',
    className: 'search-dialog__input',
    type: 'text',
    inputmode: 'search',
    enterkeyhint: 'go',
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-expanded': 'true',
    'aria-controls': 'search-dialog-listbox',
    'aria-label': t('search.inputLabel'),
    placeholder: t('search.placeholder'),
    autocomplete: 'off',
    spellcheck: 'false',
  }) as HTMLInputElement

  const clearBtn = el('button', {
    type: 'button',
    className: 'search-dialog__clear',
    'aria-label': t('search.clear'),
    hidden: 'hidden',
    onClick() {
      inputEl.value = ''
      renderResults()
      inputEl.focus()
    },
  }, '×') as HTMLButtonElement

  const closeBtn = el('button', {
    type: 'button',
    className: 'search-dialog__close',
    'aria-label': t('search.close'),
    onClick() {
      close()
    },
  }, t('search.hintClose')) as HTMLButtonElement

  const countEl = el('p', {
    className: 'search-dialog__status',
    role: 'status',
    'aria-live': 'polite',
  })

  const listboxEl = el('ul', {
    id: 'search-dialog-listbox',
    className: 'search-dialog__listbox',
    role: 'listbox',
    'aria-label': t('search.resultsLabel'),
  }) as HTMLUListElement

  const emptyEl = el('div', { className: 'search-dialog__empty', hidden: 'hidden' })
  const footerEl = el('div', { className: 'search-dialog__footer' })

  const panelEl = el(
    'div',
    { className: 'search-dialog__panel' },
    titleEl,
    el(
      'div',
      { className: 'search-dialog__header' },
      searchIcon(),
      inputEl,
      clearBtn,
      closeBtn,
    ),
    el('div', { className: 'search-dialog__meta' }, countEl),
    el('div', { className: 'search-dialog__body' }, listboxEl, emptyEl),
    footerEl,
  )

  const dialogEl = el(
    'dialog',
    {
      className: 'search-dialog',
      'aria-labelledby': 'search-dialog-title',
    },
    panelEl,
  ) as HTMLDialogElement

  document.body.append(dialogEl)

  let matches: SearchMatch<ComponentEntry>[] = []
  let optionEls: HTMLLIElement[] = []
  let activeIndex = -1
  let previousFocus: HTMLElement | null = null
  let navigated = false
  let pointerDownOnBackdrop = false

  function renderFooter() {
    footerEl.replaceChildren(
      el('span', { className: 'search-dialog__hint' }, el('kbd', { className: 'search-dialog__kbd' }, '↑↓'), ' ', t('search.hintNavigate')),
      el('span', { className: 'search-dialog__hint' }, el('kbd', { className: 'search-dialog__kbd' }, '↵'), ' ', t('search.hintOpen')),
      el('span', { className: 'search-dialog__hint' }, el('kbd', { className: 'search-dialog__kbd' }, 'Esc'), ' ', t('search.hintClose')),
    )
  }

  function setActiveIndex(nextIndex: number, scroll = false) {
    if (optionEls.length === 0) {
      activeIndex = -1
      inputEl.removeAttribute('aria-activedescendant')
      return
    }
    const clamped = ((nextIndex % optionEls.length) + optionEls.length) % optionEls.length
    if (activeIndex >= 0 && activeIndex < optionEls.length && activeIndex !== clamped) {
      const prev = optionEls[activeIndex]!
      prev.classList.remove('is-active')
      prev.setAttribute('aria-selected', 'false')
    }
    activeIndex = clamped
    const current = optionEls[activeIndex]!
    current.classList.add('is-active')
    current.setAttribute('aria-selected', 'true')
    inputEl.setAttribute('aria-activedescendant', current.id)
    if (scroll && typeof current.scrollIntoView === 'function') {
      current.scrollIntoView({ block: 'nearest' })
    }
  }

  function selectSlug(slug: string) {
    navigated = true
    dialogEl.close('navigate')
    options.onSelect(slug)
  }

  function renderEmptyState(query: string) {
    const popularButtons = popularEntries.map((entry) =>
      el(
        'button',
        {
          type: 'button',
          className: 'search-dialog__suggestion',
          onClick() {
            selectSlug(entry.slug)
          },
        },
        entry.name,
      ),
    )

    const children: Node[] = [
      el('p', { className: 'search-dialog__empty-title' }, t('search.emptyTitle', { query })),
      el('p', { className: 'search-dialog__empty-hint' }, t('search.emptyHint')),
      el(
        'button',
        {
          type: 'button',
          className: 'search-dialog__empty-clear',
          onClick() {
            inputEl.value = ''
            renderResults()
            inputEl.focus()
          },
        },
        t('search.clear'),
      ),
    ]

    if (popularButtons.length > 0) {
      children.push(
        el(
          'div',
          { className: 'search-dialog__popular' },
          el('p', { className: 'search-dialog__popular-label' }, t('search.popular')),
          el('div', { className: 'search-dialog__suggestions' }, ...popularButtons),
        ),
      )
    }

    emptyEl.replaceChildren(...children)
  }

  function renderResults() {
    const rawQuery = inputEl.value
    const trimmed = rawQuery.trim()
    clearBtn.hidden = rawQuery.length === 0
    matches = searchComponents(index, rawQuery)
    optionEls = []
    activeIndex = -1

    if (matches.length === 0) {
      listboxEl.replaceChildren()
      listboxEl.hidden = true
      emptyEl.hidden = false
      inputEl.setAttribute('aria-expanded', 'false')
      inputEl.removeAttribute('aria-activedescendant')
      renderEmptyState(trimmed)
      countEl.textContent = t('search.emptyTitle', { query: trimmed })
      return
    }

    emptyEl.hidden = true
    listboxEl.hidden = false
    inputEl.setAttribute('aria-expanded', 'true')

    const fragment = document.createDocumentFragment()
    for (let i = 0; i < matches.length; i++) {
      const entry = matches[i]!.entry
      const optionEl = el(
        'li',
        {
          id: `search-dialog-option-${i}`,
          className: 'search-dialog__option',
          role: 'option',
          'aria-selected': 'false',
          onMouseDown(event: MouseEvent) {
            event.preventDefault()
          },
          onPointerMove(event: PointerEvent) {
            if (event.pointerType === 'mouse' && activeIndex !== i) {
              setActiveIndex(i, false)
            }
          },
          onClick() {
            selectSlug(entry.slug)
          },
        },
        el(
          'div',
          { className: 'search-dialog__option-main' },
          el('span', { className: `sidebar__dot sidebar__dot--${entry.status}`, 'aria-hidden': 'true' }),
          el('span', { className: 'search-dialog__option-name' }, entry.name),
          el('span', { className: 'search-dialog__option-slug' }, `#${entry.slug}`),
          el('span', { className: 'search-dialog__option-category' }, categoryLabel(entry.category)),
        ),
        el('p', { className: 'search-dialog__option-desc' }, translateDescription(entry.description)),
      ) as HTMLLIElement

      optionEls.push(optionEl)
      fragment.append(optionEl)
    }

    listboxEl.replaceChildren(fragment)
    listboxEl.scrollTop = 0
    setActiveIndex(0, false)
    countEl.textContent = trimmed
      ? t('search.count', { count: matches.length })
      : componentCount(matches.length)
  }

  function onInput() {
    renderResults()
  }

  function onInputKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(activeIndex + 1, true)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(activeIndex - 1, true)
    } else if (event.key === 'PageDown') {
      if (optionEls.length === 0) return
      event.preventDefault()
      setActiveIndex(Math.min(optionEls.length - 1, activeIndex + 5), true)
    } else if (event.key === 'PageUp') {
      if (optionEls.length === 0) return
      event.preventDefault()
      setActiveIndex(Math.max(0, activeIndex - 5), true)
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0 && activeIndex < matches.length) {
        event.preventDefault()
        selectSlug(matches[activeIndex]!.entry.slug)
      }
    }
  }

  function onDialogPointerDown(event: PointerEvent) {
    pointerDownOnBackdrop = event.target === dialogEl
  }

  function onDialogClick(event: MouseEvent) {
    if (pointerDownOnBackdrop && event.target === dialogEl) {
      close()
    }
    pointerDownOnBackdrop = false
  }

  function onDialogClose() {
    const shouldRestore = !navigated
    navigated = false
    if (shouldRestore) {
      const target = previousFocus?.isConnected ? previousFocus : options.fallbackFocus?.() ?? null
      target?.focus()
    }
    previousFocus = null
  }

  inputEl.addEventListener('input', onInput)
  inputEl.addEventListener('keydown', onInputKeyDown)
  dialogEl.addEventListener('pointerdown', onDialogPointerDown)
  dialogEl.addEventListener('click', onDialogClick)
  dialogEl.addEventListener('close', onDialogClose)

  renderFooter()

  function open(initialQuery?: string) {
    if (dialogEl.open) {
      inputEl.focus()
      inputEl.select()
      return
    }
    // Body means nothing useful was focused, so closing falls back to the search trigger.
    const focused = document.activeElement
    previousFocus = focused instanceof HTMLElement && focused !== document.body ? focused : null
    navigated = false
    if (initialQuery !== undefined) {
      inputEl.value = initialQuery
    }
    renderResults()
    dialogEl.showModal()
    inputEl.focus()
    inputEl.select()
  }

  function close() {
    if (dialogEl.open) {
      dialogEl.close()
    }
  }

  function updateLocale() {
    titleEl.textContent = t('search.dialogTitle')
    inputEl.setAttribute('aria-label', t('search.inputLabel'))
    inputEl.placeholder = t('search.placeholder')
    clearBtn.setAttribute('aria-label', t('search.clear'))
    closeBtn.setAttribute('aria-label', t('search.close'))
    closeBtn.textContent = t('search.hintClose')
    listboxEl.setAttribute('aria-label', t('search.resultsLabel'))
    renderFooter()
    if (dialogEl.open) {
      const prevIndex = activeIndex
      renderResults()
      if (prevIndex > 0 && prevIndex < optionEls.length) {
        setActiveIndex(prevIndex, false)
      }
    }
  }

  function dispose() {
    inputEl.removeEventListener('input', onInput)
    inputEl.removeEventListener('keydown', onInputKeyDown)
    dialogEl.removeEventListener('pointerdown', onDialogPointerDown)
    dialogEl.removeEventListener('click', onDialogClick)
    dialogEl.removeEventListener('close', onDialogClose)
    dialogEl.remove()
  }

  return {
    open,
    close,
    isOpen: () => dialogEl.open,
    updateLocale,
    dispose,
  }
}
