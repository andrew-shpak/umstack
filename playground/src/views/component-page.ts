import { categories, registry, type ComponentEntry, type PropEntry } from '../registry'
import { el, clear, statusBadge, categoryTag } from '../ui'
import { renderPreview, hasPreview, disposePreview } from '../previews'
import { categoryLabel, t, translateDescription } from '../i18n'
import { copyTextToClipboard } from '../clipboard'
import {
  buildImportSnippet,
  getVerifiedSubpath,
  resolveDocSlug,
  type ParsedFrameworkGuide,
} from '../component-docs'
import { getCachedComponentGuide, loadComponentGuide } from '../component-guide-loader'
import { getAdjacentComponents } from '../component-navigation'
import {
  FRAMEWORK_IDS,
  FRAMEWORK_LABELS,
  getPreferredFramework,
  nextTabIndex,
  setPreferredFramework,
  type FrameworkId,
} from '../framework-preference'
import { frameworkPackages } from '../framework-support'
import {
  filterProps,
  isPropRequired,
  shouldShowPropsFilter,
  splitWrappableType,
} from '../props-model'
import {
  buildSectionHref,
  createSectionSlugger,
  parseSectionTarget,
  stripSectionParam,
} from '../section-anchors'
import './component-page.css'

interface TocItem {
  readonly id: string
  readonly label: string
  readonly children?: TocItem[]
}

const COPY_FEEDBACK_MS = 2200
let activePageCleanup: (() => void) | undefined

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function createCopyButton(options: {
  ariaLabel: string
  announcementLabel: string
  getText: () => string
  liveRegion: HTMLElement
  registerTimer: (id: ReturnType<typeof setTimeout>) => void
  unregisterTimer: (id: ReturnType<typeof setTimeout>) => void
  className?: string
  idleText?: string
}): HTMLButtonElement {
  const idleText = options.idleText ?? t('page.copy')
  let resetTimer: ReturnType<typeof setTimeout> | undefined

  const button = el(
    'button',
    {
      type: 'button',
      className: options.className ? `copy-btn ${options.className}` : 'copy-btn',
      'aria-label': options.ariaLabel,
      async onClick() {
        const ok = await copyTextToClipboard(options.getText())
        if (!button.isConnected) return
        if (resetTimer !== undefined) {
          clearTimeout(resetTimer)
          options.unregisterTimer(resetTimer)
        }
        button.dataset.state = ok ? 'copied' : 'error'
        button.textContent = ok ? t('page.copied') : t('page.copyFailed')
        options.liveRegion.textContent = ok
          ? t('page.copiedAnnouncement', { label: options.announcementLabel })
          : t('page.copyFailedAnnouncement', { label: options.announcementLabel })
        const timerId = setTimeout(() => {
          resetTimer = undefined
          options.unregisterTimer(timerId)
          if (!button.isConnected) return
          delete button.dataset.state
          button.textContent = idleText
        }, COPY_FEEDBACK_MS)
        resetTimer = timerId
        options.registerTimer(timerId)
      },
    },
    idleText,
  ) as HTMLButtonElement

  return button
}

function createSectionAnchorLink(options: {
  componentSlug: string
  sectionId: string
  sectionLabel: string
  liveRegion: HTMLElement
  registerTimer: (id: ReturnType<typeof setTimeout>) => void
  unregisterTimer: (id: ReturnType<typeof setTimeout>) => void
  onActivate?: () => void
  className?: string
}): HTMLAnchorElement {
  let resetTimer: ReturnType<typeof setTimeout> | undefined
  const href = buildSectionHref(options.componentSlug, options.sectionId, location.search)
  const link = el(
    'a',
    {
      href,
      className: options.className ? `section-anchor ${options.className}` : 'section-anchor',
      'aria-label': t('page.copyLink', { section: options.sectionLabel }),
      async onClick(event: MouseEvent) {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
          return
        }
        event.preventDefault()
        const nextHref = buildSectionHref(options.componentSlug, options.sectionId, location.search)
        link.href = nextHref
        try {
          history.replaceState(null, '', nextHref)
        } catch {
          // Ignore history errors in restricted contexts.
        }
        options.onActivate?.()
        const absoluteUrl = new URL(nextHref, location.href).href
        const ok = await copyTextToClipboard(absoluteUrl)
        if (!link.isConnected) return
        if (resetTimer !== undefined) {
          clearTimeout(resetTimer)
          options.unregisterTimer(resetTimer)
        }
        link.dataset.state = ok ? 'copied' : 'error'
        options.liveRegion.textContent = ok ? t('page.linkCopied') : t('page.linkCopyFailed')
        const timerId = setTimeout(() => {
          resetTimer = undefined
          options.unregisterTimer(timerId)
          if (!link.isConnected) return
          delete link.dataset.state
        }, COPY_FEEDBACK_MS)
        resetTimer = timerId
        options.registerTimer(timerId)
      },
    },
    '#',
  ) as HTMLAnchorElement

  return link
}

function renderWrappableType(type: string): HTMLElement {
  const code = el('code', { className: 'prop__type' })
  const parts = splitWrappableType(type)
  parts.forEach((part, index) => {
    code.append(document.createTextNode(part))
    if (index < parts.length - 1) code.append(document.createElement('wbr'))
  })
  return code
}

function renderPropRow(prop: PropEntry): HTMLElement {
  const required = isPropRequired(prop)
  const nameCell = el(
    'td',
    { 'data-label': t('page.prop') },
    el(
      'div',
      { className: 'prop__name-wrap' },
      el('code', { className: 'prop__name' }, prop.name),
      required ? el('span', { className: 'prop__badge prop__badge--required' }, t('page.required')) : null,
    ),
  )
  const typeCell = el('td', { 'data-label': t('page.type') }, renderWrappableType(prop.type))
  const defaultCell = el(
    'td',
    { className: 'prop__default', 'data-label': t('page.default') },
    prop.default
      ? el('code', { className: 'prop__default-code' }, prop.default)
      : el('span', { className: 'prop__default-empty', 'aria-label': t('page.noDefault') }, '\u2014'),
  )
  const descCell = el('td', { 'data-label': t('page.description') }, translateDescription(prop.description))
  return el('tr', null, nameCell, typeCell, defaultCell, descCell)
}

export function renderComponentPage(container: HTMLElement, entry: ComponentEntry) {
  activePageCleanup?.()
  activePageCleanup = undefined
  clear(container)

  const pageAbort = new AbortController()
  const timers = new Set<ReturnType<typeof setTimeout>>()
  let tocObserver: IntersectionObserver | undefined
  let disposed = false

  const registerTimer = (id: ReturnType<typeof setTimeout>) => {
    timers.add(id)
  }
  const unregisterTimer = (id: ReturnType<typeof setTimeout>) => {
    timers.delete(id)
  }

  const disposePage = () => {
    if (disposed) return
    disposed = true
    pageAbort.abort()
    tocObserver?.disconnect()
    tocObserver = undefined
    for (const id of timers) clearTimeout(id)
    timers.clear()
  }

  window.addEventListener('hashchange', disposePage, { once: true, signal: pageAbort.signal })
  activePageCleanup = disposePage

  const pageLiveRegion = el('p', {
    className: 'sr-only',
    role: 'status',
    'aria-live': 'polite',
  })

  const pageContent = el('div', { className: 'page__content' })
  const tocNav = el('nav', {
    className: 'page__toc',
    'aria-label': t('page.onThisPage'),
  })
  const pageAside = el('aside', { className: 'page__aside' }, tocNav)
  const pageLayout = el('div', { className: 'page__layout' }, pageContent, pageAside)
  const article = el('article', { className: 'component-page' }, pageLayout, pageLiveRegion)

  // Header
  const header = el(
    'header',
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
  pageContent.appendChild(header)

  let previewMount: HTMLElement | null = null
  let previewSubsections: TocItem[] = []
  const hasPreviewSection = hasPreview(entry.slug)
  const hasExampleSection = Boolean(entry.example)
  const hasPropsSection = Boolean(entry.props && entry.props.length > 0)

  const focusSection = (sectionId: string, instant = false) => {
    const target = document.getElementById(sectionId)
    if (!target) return
    const behavior: ScrollBehavior = instant || prefersReducedMotion() ? 'auto' : 'smooth'
    target.scrollIntoView({ behavior, block: 'start' })
    const heading = target.matches('h2, h3') ? target : target.querySelector<HTMLElement>('h2, h3')
    if (heading) {
      heading.setAttribute('tabindex', '-1')
      heading.focus({ preventScroll: true })
    }
  }

  const updateToc = () => {
    const items: TocItem[] = []
    if (hasPreviewSection) {
      items.push({
        id: 'section-preview',
        label: t('preview.title'),
        children: previewSubsections.length >= 2 ? previewSubsections : undefined,
      })
    }
    if (hasExampleSection) {
      items.push({ id: 'section-example', label: t('page.example') })
    }
    if (hasPropsSection) {
      items.push({ id: 'section-props', label: t('page.props') })
    }

    const linkMap = new Map<string, HTMLAnchorElement>()
    const setActiveLink = (activeId: string | null) => {
      for (const [id, link] of linkMap) {
        if (id === activeId) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }

    const createTocLink = (item: TocItem, nested: boolean) => {
      const href = buildSectionHref(entry.slug, item.id, location.search)
      const link = el(
        'a',
        {
          className: nested ? 'page__toc-link page__toc-link--nested' : 'page__toc-link',
          href,
          onClick(event: MouseEvent) {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
              return
            }
            event.preventDefault()
            const nextHref = buildSectionHref(entry.slug, item.id, location.search)
            try {
              history.replaceState(null, '', nextHref)
            } catch {
              // Ignore history errors in restricted contexts.
            }
            setActiveLink(item.id)
            focusSection(item.id)
          },
        },
        item.label,
      ) as HTMLAnchorElement
      linkMap.set(item.id, link)
      return link
    }

    const list = el('ul', { className: 'page__toc-list' })
    for (const item of items) {
      const li = el('li', { className: 'page__toc-item' }, createTocLink(item, false))
      if (item.children && item.children.length > 0) {
        const subList = el('ul', { className: 'page__toc-sublist' })
        for (const child of item.children) {
          subList.appendChild(el('li', { className: 'page__toc-item' }, createTocLink(child, true)))
        }
        li.appendChild(subList)
      }
      list.appendChild(li)
    }

    clear(tocNav)
    if (items.length === 0) {
      pageAside.hidden = true
      return
    }
    pageAside.hidden = false
    tocNav.append(el('p', { className: 'page__toc-title', 'aria-hidden': 'true' }, t('page.onThisPage')), list)

    tocObserver?.disconnect()
    tocObserver = undefined
    if (typeof IntersectionObserver !== 'undefined') {
      const observedIds = [...linkMap.keys()]
      const visible = new Set<string>()
      tocObserver = new IntersectionObserver(
        entries => {
          if (disposed) return
          for (const item of entries) {
            if (item.isIntersecting) visible.add(item.target.id)
            else visible.delete(item.target.id)
          }
          const firstVisible = observedIds.find(id => visible.has(id))
          if (firstVisible) setActiveLink(firstVisible)
        },
        {
          root: container,
          rootMargin: '-8% 0px -70% 0px',
          threshold: 0,
        },
      )
      for (const id of observedIds) {
        const node = document.getElementById(id)
        if (node) tocObserver.observe(node)
      }
    }
  }

  const enhancePreviewSections = () => {
    previewSubsections = []
    if (!previewMount) return
    const slugger = createSectionSlugger()
    const sections = previewMount.querySelectorAll<HTMLElement>('.showcase__section')
    for (const section of sections) {
      const heading = section.querySelector<HTMLElement>(':scope > h3.showcase__label, :scope > .showcase__head > h3.showcase__label')
      const label = heading?.textContent?.trim()
      if (!heading || !label) continue

      const sectionId = slugger(label, 'demo')
      section.id = sectionId
      previewSubsections.push({ id: sectionId, label })

      if (!heading.parentElement?.classList.contains('showcase__head')) {
        const head = el('div', { className: 'showcase__head' })
        section.insertBefore(head, heading)
        head.append(
          heading,
          createSectionAnchorLink({
            componentSlug: entry.slug,
            sectionId,
            sectionLabel: label,
            liveRegion: pageLiveRegion,
            registerTimer,
            unregisterTimer,
            className: 'section-anchor--compact',
          }),
        )
      }
    }
    updateToc()
  }

  // Preview section
  if (hasPreviewSection) {
    previewMount = el('div', { className: 'preview__mount' })
    const viewport = el('div', { className: 'preview__viewport', dir: 'ltr' }, previewMount)
    const feedback = el('p', { className: 'preview__feedback', role: 'status' })
    let isRtl = false

    const remountPreview = () => {
      if (!previewMount) return
      // Release framework roots and global listeners before removing their DOM.
      disposePreview()
      clear(previewMount)
      renderPreview(entry.slug, previewMount)
      enhancePreviewSections()
    }

    const widthSelect = el(
      'select',
      {
        className: 'preview__select',
        id: 'preview-width',
        'aria-describedby': 'preview-width-hint',
        onChange(event: Event) {
          const value = (event.currentTarget as HTMLSelectElement).value
          viewport.style.maxWidth = value === 'full' ? '100%' : `${value}px`
          viewport.dataset.constrained = value === 'full' ? 'false' : 'true'
        },
      },
      el('option', { value: 'full' }, t('preview.full')),
      el('option', { value: '768' }, t('preview.tablet')),
      el('option', { value: '375' }, t('preview.mobile')),
      el('option', { value: '320' }, t('preview.narrow')),
    )

    const rtlButton = el(
      'button',
      {
        className: 'preview__toggle',
        id: 'preview-rtl',
        type: 'button',
        'aria-pressed': 'false',
        'aria-label': t('preview.rtlLabel'),
        onClick() {
          isRtl = !isRtl
          rtlButton.setAttribute('aria-pressed', String(isRtl))
          viewport.dir = isRtl ? 'rtl' : 'ltr'
          remountPreview()
          feedback.textContent = isRtl ? t('preview.dirRtlDone') : t('preview.dirLtrDone')
        },
      },
      t('preview.rtl'),
    )

    const toolbar = el(
      'div',
      { className: 'preview__toolbar' },
      el('label', { className: 'preview__control', for: 'preview-width' }, t('preview.width'), widthSelect),
      el(
        'div',
        { className: 'preview__control preview__control--compact' },
        el('span', { className: 'preview__control-label', 'aria-hidden': 'true' }, t('preview.direction')),
        rtlButton,
      ),
      el(
        'button',
        {
          className: 'preview__reset',
          type: 'button',
          onClick() {
            remountPreview()
            feedback.textContent = t('preview.resetDone')
          },
        },
        t('preview.reset'),
      ),
    )

    const previewSection = el(
      'section',
      { className: 'page__section page__preview', id: 'section-preview' },
      el('h2', { className: 'section__title' }, t('preview.title')),
      toolbar,
      el('p', { className: 'preview__hint', id: 'preview-width-hint' }, t('preview.widthHint')),
      el('div', { className: 'preview__container' }, viewport),
      feedback,
    )
    pageContent.appendChild(previewSection)
  } else if (entry.status === 'planned') {
    const planned = el(
      'section',
      { className: 'page__section' },
      el(
        'div',
        { className: 'planned__card' },
        el('div', { className: 'planned__icon', 'aria-hidden': 'true' }, '\u25CB'),
        el('p', { className: 'planned__text' }, t('page.planned')),
      ),
    )
    pageContent.appendChild(planned)
  } else {
    pageContent.appendChild(el('p', { className: 'planned__text' }, t('page.previewUnavailable')))
  }

  // Code example section with WAI-ARIA framework tabs, install/import lines, and copy controls
  if (entry.example) {
    let activeFramework: FrameworkId = getPreferredFramework()
    let parsedGuides: Partial<Record<FrameworkId, ParsedFrameworkGuide>> | null = getCachedComponentGuide(entry.slug)
    const hasRemoteGuide = resolveDocSlug(entry.slug) !== null && parsedGuides === null
    let guideState: 'idle' | 'loading' | 'loaded' | 'error' = hasRemoteGuide ? 'loading' : 'loaded'
    let guideLoadGeneration = 0

    const codeLiveRegion = el('p', {
      className: 'sr-only',
      role: 'status',
      'aria-live': 'polite',
    })

    const panelId = `code-panel-${entry.slug}`
    const tabButtons = new Map<FrameworkId, HTMLButtonElement>()
    const tabList = el('div', {
      className: 'code-tabs',
      role: 'tablist',
      'aria-label': t('page.frameworks'),
    })

    const panel = el('div', {
      className: 'code-panel',
      role: 'tabpanel',
      id: panelId,
      'aria-labelledby': `code-tab-${activeFramework}`,
    })

    const renderCodePanel = () => {
      const fw = activeFramework
      const pkg = frameworkPackages[fw]
      const parsed = parsedGuides?.[fw]
      const importSnippet = buildImportSnippet(entry.slug, fw, pkg.name, pkg.exports, parsed)
      const subpath = getVerifiedSubpath(entry.slug, pkg.name, pkg.exports)

      panel.setAttribute('aria-labelledby', `code-tab-${fw}`)

      // Install & import strip
      const installCode = el('code', { className: 'install-strip__code' }, pkg.installCommand)
      const installRow = el(
        'div',
        { className: 'install-strip__row' },
        el('span', { className: 'install-strip__label' }, t('page.install')),
        el(
          'div',
          { className: 'install-strip__value' },
          installCode,
          pkg.peerRanges ? el('span', { className: 'install-strip__meta' }, pkg.peerRanges) : null,
        ),
        createCopyButton({
          ariaLabel: t('page.copyInstall'),
          announcementLabel: t('page.install'),
          getText: () => pkg.installCommand,
          liveRegion: codeLiveRegion,
          registerTimer,
          unregisterTimer,
          className: 'copy-btn--quiet',
        }),
      )

      const showSubpathHint = Boolean(subpath && !importSnippet.includes(subpath))
      const importRow = el(
        'div',
        { className: 'install-strip__row' },
        el('span', { className: 'install-strip__label' }, t('page.import')),
        el(
          'div',
          { className: 'install-strip__value' },
          el('code', { className: 'install-strip__code install-strip__code--multiline' }, importSnippet),
          showSubpathHint && subpath
            ? el('span', { className: 'install-strip__meta' }, t('page.subpathHint', { specifier: subpath }))
            : null,
        ),
        createCopyButton({
          ariaLabel: t('page.copyImport'),
          announcementLabel: t('page.import'),
          getText: () => importSnippet,
          liveRegion: codeLiveRegion,
          registerTimer,
          unregisterTimer,
          className: 'copy-btn--quiet',
        }),
      )

      const setupStrip = el('div', { className: 'install-strip' }, installRow, importRow)

      // Example snippet body
      const notes: string[] = []
      if (parsed?.fallback) {
        notes.push(t('page.exampleWebFallbackNote', { framework: FRAMEWORK_LABELS[fw] }))
      } else if (parsed?.registerWeb) {
        notes.push(t('page.exampleRegisterWebNote'))
      }
      if (parsed?.vueCustomElement) {
        notes.push(t('page.exampleVueCustomElementNote'))
      }
      if (entry.slug === 'umsystem-workflow' && fw !== 'web') {
        notes.push(t('page.exampleWorkflowNote', { pkg: pkg.name }))
      }

      let codeBody: HTMLElement
      let copyableCode: string | null = null
      let language = parsed?.language ?? 'ts'

      if (guideState === 'loading' && fw !== 'web') {
        codeBody = el(
          'div',
          { className: 'code-card__status', role: 'status', 'aria-busy': 'true' },
          t('page.loadingExample', { framework: FRAMEWORK_LABELS[fw] }),
        )
      } else if (guideState === 'error' && fw !== 'web') {
        codeBody = el(
          'div',
          { className: 'preview__error', role: 'alert' },
          el('p', { className: 'preview__error-title' }, t('page.exampleLoadError', { framework: FRAMEWORK_LABELS[fw] })),
          el(
            'button',
            {
              type: 'button',
              className: 'preview__retry',
              onClick() {
                void fetchGuide()
              },
            },
            t('preview.retry'),
          ),
        )
      } else {
        copyableCode = parsed?.code ?? entry.example ?? ''
        const codeEl = el('code', null, copyableCode)
        codeBody = el(
          'pre',
          {
            className: 'code__block',
            tabindex: '0',
            'aria-label': t('page.codeExample', { name: `${entry.name} (${FRAMEWORK_LABELS[fw]})` }),
          },
          codeEl,
        )
      }

      const codeHeader = el(
        'div',
        { className: 'code-card__header' },
        el('span', { className: 'code-card__lang' }, `${FRAMEWORK_LABELS[fw]} · ${language}`),
        copyableCode !== null
          ? createCopyButton({
              ariaLabel: t('page.copyCode', { framework: FRAMEWORK_LABELS[fw] }),
              announcementLabel: `${entry.name} ${FRAMEWORK_LABELS[fw]}`,
              getText: () => copyableCode ?? '',
              liveRegion: codeLiveRegion,
              registerTimer,
              unregisterTimer,
            })
          : null,
      )

      const noteNodes = notes.map(note => el('p', { className: 'code-card__note' }, note))
      const codeCard = el('div', { className: 'code-card' }, codeHeader, ...noteNodes, codeBody)
      panel.replaceChildren(setupStrip, codeCard)
    }

    const selectFramework = (next: FrameworkId, focusTab = false) => {
      activeFramework = next
      setPreferredFramework(next)
      for (const [fw, btn] of tabButtons) {
        const selected = fw === next
        btn.setAttribute('aria-selected', String(selected))
        btn.setAttribute('tabindex', selected ? '0' : '-1')
      }
      if (focusTab) tabButtons.get(next)?.focus()
      renderCodePanel()
    }

    FRAMEWORK_IDS.forEach((fw, index) => {
      const selected = fw === activeFramework
      const tab = el(
        'button',
        {
          type: 'button',
          role: 'tab',
          id: `code-tab-${fw}`,
          className: 'code-tabs__tab',
          'aria-selected': String(selected),
          'aria-controls': panelId,
          tabindex: selected ? '0' : '-1',
          onClick() {
            selectFramework(fw)
          },
          onKeyDown(event: KeyboardEvent) {
            const isRtlDir = typeof getComputedStyle === 'function' && getComputedStyle(tabList).direction === 'rtl'
            const nextIndex = nextTabIndex(index, FRAMEWORK_IDS.length, event.key, isRtlDir)
            if (nextIndex === null) return
            event.preventDefault()
            const targetFw = FRAMEWORK_IDS[nextIndex]
            if (targetFw) selectFramework(targetFw, true)
          },
        },
        FRAMEWORK_LABELS[fw],
      ) as HTMLButtonElement
      tabButtons.set(fw, tab)
      tabList.appendChild(tab)
    })

    const fetchGuide = async () => {
      const current = ++guideLoadGeneration
      guideState = 'loading'
      renderCodePanel()
      try {
        const loaded = await loadComponentGuide(entry.slug)
        if (disposed || current !== guideLoadGeneration) return
        parsedGuides = loaded
        guideState = 'loaded'
        renderCodePanel()
      } catch {
        if (disposed || current !== guideLoadGeneration) return
        guideState = 'error'
        renderCodePanel()
      }
    }

    const exampleHeading = el(
      'div',
      { className: 'section__head' },
      el('h2', { className: 'section__title' }, t('page.example')),
      createSectionAnchorLink({
        componentSlug: entry.slug,
        sectionId: 'section-example',
        sectionLabel: t('page.example'),
        liveRegion: pageLiveRegion,
        registerTimer,
        unregisterTimer,
      }),
    )

    const codeSection = el(
      'section',
      { className: 'page__section page__example', id: 'section-example' },
      exampleHeading,
      tabList,
      panel,
      codeLiveRegion,
    )
    pageContent.appendChild(codeSection)
    renderCodePanel()
    if (hasRemoteGuide) void fetchGuide()
  }

  // Props table
  if (entry.props && entry.props.length > 0) {
    const allProps = entry.props
    const thead = el(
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

    const tbody = el('tbody')
    const renderRows = (rows: PropEntry[], query: string) => {
      tbody.replaceChildren()
      if (rows.length === 0) {
        tbody.appendChild(
          el(
            'tr',
            { className: 'props__empty-row' },
            el('td', { colspan: '4', className: 'props__empty-cell' }, t('page.propsEmpty', { query })),
          ),
        )
        return
      }
      for (const prop of rows) tbody.appendChild(renderPropRow(prop))
    }
    renderRows(allProps, '')

    let filterBar: HTMLElement | null = null
    if (shouldShowPropsFilter(allProps)) {
      const countStatus = el('p', { className: 'props-filter__count', role: 'status', 'aria-live': 'polite' })
      const filterInput = el('input', {
        id: 'props-filter-input',
        type: 'search',
        className: 'props-filter__input',
        placeholder: t('page.filterPropsPlaceholder'),
        autocomplete: 'off',
        spellcheck: 'false',
        onInput() {
          const query = filterInput.value
          const matched = filterProps(allProps, query, translateDescription)
          renderRows(matched, query.trim())
          countStatus.textContent = query.trim()
            ? t('page.propsFilterCount', { shown: matched.length, total: allProps.length })
            : ''
        },
        onKeyDown(event: KeyboardEvent) {
          if (event.key === 'Escape' && filterInput.value) {
            event.preventDefault()
            filterInput.value = ''
            renderRows(allProps, '')
            countStatus.textContent = ''
          }
        },
      }) as HTMLInputElement

      filterBar = el(
        'div',
        { className: 'props-filter' },
        el('label', { className: 'props-filter__label', for: filterInput.id }, t('page.filterProps')),
        filterInput,
        countStatus,
      )
    }

    const table = el('table', { className: 'props__table' }, thead, tbody)
    const propsHeading = el(
      'div',
      { className: 'section__head' },
      el('h2', { className: 'section__title' }, t('page.props')),
      createSectionAnchorLink({
        componentSlug: entry.slug,
        sectionId: 'section-props',
        sectionLabel: t('page.props'),
        liveRegion: pageLiveRegion,
        registerTimer,
        unregisterTimer,
      }),
    )

    const propsSection = el(
      'section',
      { className: 'page__section page__props', id: 'section-props' },
      propsHeading,
      filterBar,
      el(
        'div',
        {
          className: 'props__wrapper',
          tabindex: '0',
          role: 'region',
          'aria-label': t('page.properties', { name: entry.name }),
        },
        table,
      ),
    )
    pageContent.appendChild(propsSection)
  }

  // Previous / Next component links
  const { previous, next } = getAdjacentComponents(registry, categories, entry.slug)
  if (previous || next) {
    const pager = el(
      'nav',
      { className: 'page__pager', 'aria-label': t('page.pagination') },
      previous
        ? el(
            'a',
            { className: 'page__pager-link page__pager-link--prev', href: `#${previous.slug}` },
            el('span', { className: 'page__pager-dir' }, `\u2190 ${t('page.previous')}`),
            el('span', { className: 'page__pager-name' }, previous.name),
            el('span', { className: 'page__pager-category' }, categoryLabel(previous.category)),
          )
        : el('span', { className: 'page__pager-spacer', 'aria-hidden': 'true' }),
      next
        ? el(
            'a',
            { className: 'page__pager-link page__pager-link--next', href: `#${next.slug}` },
            el('span', { className: 'page__pager-dir' }, `${t('page.next')} \u2192`),
            el('span', { className: 'page__pager-name' }, next.name),
            el('span', { className: 'page__pager-category' }, categoryLabel(next.category)),
          )
        : el('span', { className: 'page__pager-spacer', 'aria-hidden': 'true' }),
    )
    pageContent.appendChild(pager)
  }

  container.appendChild(article)

  if (previewMount) {
    renderPreview(entry.slug, previewMount)
    enhancePreviewSections()
  } else {
    updateToc()
  }

  // Resolve section deep link (?section=<slug>/<id>#<slug>) without breaking main.ts hash routing
  const deepLink = parseSectionTarget(location.search, entry.slug)
  if (deepLink.stale) {
    try {
      history.replaceState(null, '', `${stripSectionParam(location.search)}${location.hash}`)
    } catch {
      // Ignore history errors in restricted contexts.
    }
  } else if (deepLink.sectionId) {
    const targetId = deepLink.sectionId
    queueMicrotask(() => {
      if (!disposed) focusSection(targetId, true)
    })
  }
}
