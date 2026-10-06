import '@umstack/core/css/stat'

let nextStatId = 0

/** Attribute content is plain text; named slots accept rich label/value/icon content. */
export class UmStat extends HTMLElement {
  static observedAttributes = ['label', 'value', 'description', 'trend', 'direction', 'tone', 'variant', 'accent-value', 'disable-animation']

  private root: HTMLDivElement | undefined
  private readonly icon = document.createElement('span')
  private readonly label = document.createElement('dt')
  private readonly value = document.createElement('dd')
  private readonly description = document.createElement('p')
  private readonly trend = document.createElement('p')
  private readonly trendSymbol = document.createElement('span')
  private readonly trendDirection = document.createElement('span')
  private readonly extras = document.createElement('div')
  private readonly text = {
    label: document.createTextNode(''),
    value: document.createTextNode(''),
    description: document.createTextNode(''),
    trend: document.createTextNode(''),
  }
  private observer: MutationObserver | undefined

  connectedCallback() {
    if (!this.root) this.build()
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.patch())
    this.observer.observe(this, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['slot'] })
    this.patch()
  }

  disconnectedCallback() { this.observer?.disconnect() }
  attributeChangedCallback() { if (this.isConnected && this.root) this.patch() }

  private build() {
    const id = `um-stat-${++nextStatId}`
    this.root = document.createElement('div')
    this.root.className = 'stat'
    this.root.setAttribute('role', 'group')
    this.root.setAttribute('aria-labelledby', `${id}-label`)
    this.icon.className = 'stat-icon'
    this.icon.setAttribute('aria-hidden', 'true')
    const body = document.createElement('div')
    body.className = 'stat-body'
    const metric = document.createElement('dl')
    metric.className = 'stat-metric'
    this.label.className = 'stat-label'
    this.label.id = `${id}-label`
    this.label.append(this.text.label)
    this.value.className = 'stat-value'
    this.value.append(this.text.value)
    metric.append(this.label, this.value)
    this.description.className = 'stat-description'
    this.description.id = `${id}-description`
    this.description.append(this.text.description)
    this.trend.className = 'stat-trend'
    this.trend.id = `${id}-trend`
    this.trendSymbol.className = 'stat-trend-symbol'
    this.trendSymbol.setAttribute('aria-hidden', 'true')
    this.trendDirection.className = 'stat-trend-direction'
    this.trend.append(this.trendSymbol, this.trendDirection, this.text.trend)
    this.extras.className = 'stat-extra'
    body.append(metric, this.description, this.trend, this.extras)
    this.root.append(this.icon, body)
    this.append(this.root)
  }

  private patch() {
    const slots = { icon: this.icon, label: this.label, value: this.value, description: this.description, trend: this.trend }
    const internal = new Set<Node>([this.root!, this.trendSymbol, this.trendDirection, ...Object.values(this.text)])
    const nodes = [...this.childNodes, ...Object.values(slots).flatMap((slot) => [...slot.childNodes]), ...this.extras.childNodes]
    for (const node of nodes) {
      if (internal.has(node)) continue
      const name = node instanceof Element ? node.getAttribute('slot') : null
      const target = name && Object.prototype.hasOwnProperty.call(slots, name) ? slots[name as keyof typeof slots] : this.extras
      if (node.parentNode !== target) target.append(node)
    }
    for (const name of ['label', 'value', 'description', 'trend'] as const) {
      const hasSlot = [...slots[name].childNodes].some((node) => !internal.has(node))
      const content = hasSlot ? '' : this.getAttribute(name) ?? ''
      if (this.text[name].data !== content) this.text[name].data = content
    }

    const hasContent = (element: HTMLElement) => Boolean(element.textContent?.trim()) || element.children.length > 0
    this.icon.hidden = !hasContent(this.icon)
    this.description.hidden = !hasContent(this.description)
    const hasTrend = this.text.trend.data !== '' || [...this.trend.childNodes].some((node) => !internal.has(node))
    this.trend.hidden = !hasTrend
    this.extras.hidden = !hasContent(this.extras)
    const direction = this.getAttribute('direction')
    const symbols: Record<string, string> = { up: '↑', down: '↓', neutral: '→' }
    const labels: Record<string, string> = { up: 'Increasing: ', down: 'Decreasing: ', neutral: 'Unchanged: ' }
    const validDirection = direction && Object.prototype.hasOwnProperty.call(symbols, direction) ? direction : undefined
    const symbol = validDirection ? symbols[validDirection]! : ''
    const label = validDirection ? labels[validDirection]! : ''
    if (this.trendSymbol.textContent !== symbol) this.trendSymbol.textContent = symbol
    if (this.trendDirection.textContent !== label) this.trendDirection.textContent = label
    if (validDirection) this.trend.dataset.direction = validDirection
    else delete this.trend.dataset.direction

    const describedBy = [this.description.hidden ? '' : this.description.id, this.trend.hidden ? '' : this.trend.id].filter(Boolean).join(' ')
    if (describedBy) this.root!.setAttribute('aria-describedby', describedBy)
    else this.root!.removeAttribute('aria-describedby')
    this.root!.dataset.tone = this.getAttribute('tone') ?? 'default'
    this.root!.dataset.variant = this.getAttribute('variant') ?? 'card'
    for (const [attribute, data] of [['accent-value', 'accentValue'], ['disable-animation', 'disableAnimation']] as const) {
      if (this.hasAttribute(attribute)) this.root!.dataset[data] = ''
      else delete this.root!.dataset[data]
    }
  }
}
