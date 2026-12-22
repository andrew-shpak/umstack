import { item, section, showcase } from './showcase'

const tileStyle = 'padding:0.625rem 0.875rem;border-radius:var(--um-radius-medium, 8px);border:1px solid var(--um-default-200, #e4e4e7);background:var(--um-content1, #ffffff);font-size:0.875rem'
const frameStyle = 'border:1px dashed var(--um-default-300, #d4d4d8);border-radius:var(--um-radius-medium, 8px);padding:0.75rem;background:var(--um-default-50, transparent)'
const fabStageStyle = 'position:relative;contain:layout;transform:translateZ(0);min-block-size:10.5rem;inline-size:100%;max-inline-size:26rem;border:1px dashed var(--um-default-300, #d4d4d8);border-radius:var(--um-radius-large, 12px);padding:1rem;background:var(--um-content1, #ffffff);overflow:hidden'

function tile(text: string): string {
  return `<div style="${tileStyle}">${text}</div>`
}

export function stackPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Vertical stack (default)', `
      <div style="inline-size:100%;${frameStyle}">
        <um-stack gap="12">
          ${tile('Module 1: Foundations')}
          ${tile('Module 2: Data structures')}
          ${tile('Module 3: Graph algorithms')}
        </um-stack>
      </div>
    `),
    section('Horizontal with align and justify', `
      <div style="inline-size:100%;${frameStyle}">
        <um-stack direction="horizontal" gap="12" align="center" justify="between" wrap>
          <div>
            <strong>Linear Algebra</strong>
            <div style="font-size:0.8125rem;opacity:0.75">12 modules · Fall semester</div>
          </div>
          <um-stack direction="horizontal" gap="8" align="center">
            <um-chip variant="flat" color="success" size="sm">Open</um-chip>
            <um-button size="sm" color="primary">Enroll</um-button>
          </um-stack>
        </um-stack>
      </div>
    `),
    section('Narrow container with wrap', `
      <div style="inline-size:18rem;max-inline-size:100%;${frameStyle}">
        <um-stack direction="horizontal" gap="8" wrap>
          <um-chip variant="flat">Algorithms</um-chip>
          <um-chip variant="flat" color="primary">Accessibility</um-chip>
          <um-chip variant="flat" color="secondary">TypeScript</um-chip>
          <um-chip variant="flat" color="success">Testing</um-chip>
          <um-chip variant="flat" color="warning">Systems</um-chip>
        </um-stack>
      </div>
    `),
    section('RTL horizontal stack', `
      <div dir="rtl" style="inline-size:100%;${frameStyle}">
        <um-stack direction="horizontal" gap="12" align="center" justify="between" wrap>
          ${tile('1. Вступ')}
          ${tile('2. Практика')}
          ${tile('3. Залік')}
        </um-stack>
      </div>
    `),
  )
}

export function gridPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Fixed 3-column grid', `
      <div style="inline-size:100%">
        <um-grid columns="3" gap="1rem">
          ${tile('Algorithms · 24 students')}
          ${tile('Operating Systems · 19 students')}
          ${tile('Databases · 31 students')}
          ${tile('Compilers · 14 students')}
          ${tile('Networks · 27 students')}
          ${tile('Security · 22 students')}
        </um-grid>
      </div>
    `),
    section('Responsive auto-fit (min-item-width="200")', `
      <div style="inline-size:100%">
        <um-grid min-item-width="200" gap="12">
          <um-card shadow="sm"><um-card-header>Week 1</um-card-header><um-card-body>Vector spaces and linear maps.</um-card-body></um-card>
          <um-card shadow="sm"><um-card-header>Week 2</um-card-header><um-card-body>Matrix decomposition and rank.</um-card-body></um-card>
          <um-card shadow="sm"><um-card-header>Week 3</um-card-header><um-card-body>Eigenvalues and eigenvectors.</um-card-body></um-card>
          <um-card shadow="sm"><um-card-header>Week 4</um-card-header><um-card-body>Orthogonality and projections.</um-card-body></um-card>
        </um-grid>
      </div>
    `),
    section('Narrow container (min-item-width="180")', `
      <div style="inline-size:20rem;max-inline-size:100%;${frameStyle}">
        <um-grid min-item-width="180" gap="8">
          ${tile('Stacks to 1 column when space is tight')}
          ${tile('Expands automatically when wider')}
        </um-grid>
      </div>
    `),
  )
}

export function containerPreview(c: HTMLElement) {
  const sizes = ['sm', 'md', 'lg', 'xl', 'full'] as const
  c.innerHTML = showcase(
    section('Container sizes', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.75rem">
        ${sizes.map(size => `
          <div style="${frameStyle}">
            <um-container size="${size}">
              <div style="${tileStyle}"><strong>size="${size}"</strong> — Centered max-width container with responsive inline padding.</div>
            </um-container>
          </div>
        `).join('')}
      </div>
    `),
    section('Flush (no inline padding)', `
      <div style="inline-size:100%;${frameStyle}">
        <um-container size="md" flush>
          <div style="${tileStyle}"><strong>flush</strong> — Inline padding removed so edge-to-edge bands align with the container width.</div>
        </um-container>
      </div>
    `),
  )
}

export function aspectRatioPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Common ratios', `
      <div style="inline-size:100%">
        <um-grid min-item-width="180" gap="16">
          ${item('16 / 9 (default)', `
            <div style="inline-size:100%;border-radius:10px;overflow:hidden">
              <um-aspect-ratio ratio="16 / 9">
                <img src="/avatar-demo.svg" alt="16 by 9 course thumbnail" />
              </um-aspect-ratio>
            </div>
          `)}
          ${item('4 / 3', `
            <div style="inline-size:100%;border-radius:10px;overflow:hidden">
              <um-aspect-ratio ratio="4 / 3">
                <img src="/avatar-demo.svg" alt="4 by 3 lecture slide preview" />
              </um-aspect-ratio>
            </div>
          `)}
          ${item('1 / 1 (square)', `
            <div style="inline-size:100%;border-radius:10px;overflow:hidden">
              <um-aspect-ratio ratio="1">
                <img src="/avatar-demo.svg" alt="Square instructor portrait" />
              </um-aspect-ratio>
            </div>
          `)}
        </um-grid>
      </div>
    `),
    section('Narrow card frame (21 / 9)', `
      <div style="inline-size:20rem;max-inline-size:100%">
        <div style="border-radius:10px;overflow:hidden">
          <um-aspect-ratio ratio="21 / 9">
            <img src="/avatar-demo.svg" alt="Wide banner cover" />
          </um-aspect-ratio>
        </div>
      </div>
    `),
  )
}

export function timelinePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Course publication history', `
      <div style="inline-size:100%;max-inline-size:32rem">
        <um-timeline label="Course history">
          <um-timeline-item title="Draft created" time="1 September" date-time="2026-09-01" color="success">
            Syllabus and 12 weekly modules uploaded by Olena Kovalenko.
          </um-timeline-item>
          <um-timeline-item title="Peer review" time="5 September" date-time="2026-09-05" color="primary" current>
            Faculty committee is reviewing credit allocation and lab prerequisites.
          </um-timeline-item>
          <um-timeline-item title="Student enrollment opens" time="12 September" date-time="2026-09-12">
            Registration opens for fall semester cohorts.
          </um-timeline-item>
        </um-timeline>
      </div>
    `),
    section('Semantic marker colors', `
      <div style="inline-size:100%;max-inline-size:32rem">
        <um-timeline label="Deployment checks">
          <um-timeline-item title="Tests passed" color="success">All 480 assertions succeeded.</um-timeline-item>
          <um-timeline-item title="Quota warning" color="warning">Storage reached 85% capacity.</um-timeline-item>
          <um-timeline-item title="Webhook failed" color="danger">Retry scheduled in 5 minutes.</um-timeline-item>
        </um-timeline>
      </div>
    `),
    section('RTL timeline', `
      <div dir="rtl" style="inline-size:100%;max-inline-size:28rem">
        <um-timeline label="Історія курсу">
          <um-timeline-item title="Чернетку створено" time="1 вересня" date-time="2026-09-01" color="success">
            Додано навчальний план.
          </um-timeline-item>
          <um-timeline-item title="На перевірці" color="primary" current>
            Очікує підтвердження кафедри.
          </um-timeline-item>
        </um-timeline>
      </div>
    `),
  )
}

export function keyValuePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Horizontal with dividers', `
      <div style="inline-size:100%;max-inline-size:32rem">
        <um-key-value divided>
          <um-key-value-item label="Course code">CS-204</um-key-value-item>
          <um-key-value-item label="Credits">5 ECTS</um-key-value-item>
          <um-key-value-item label="Coordinator">Olena Kovalenko</um-key-value-item>
          <um-key-value-item label="Status"><um-chip size="sm" variant="flat" color="success">Published</um-chip></um-key-value-item>
        </um-key-value>
      </div>
    `),
    section('Vertical orientation (narrow width)', `
      <div style="inline-size:18rem;max-inline-size:100%;${frameStyle}">
        <um-key-value orientation="vertical" divided>
          <um-key-value-item label="Schedule">Tuesdays &amp; Thursdays, 10:00–11:30</um-key-value-item>
          <um-key-value-item label="Room">Building 3, Auditorium 214</um-key-value-item>
          <um-key-value-item label="Enrollment">42 / 50 seats filled</um-key-value-item>
        </um-key-value>
      </div>
    `),
    section('RTL key-value list', `
      <div dir="rtl" style="inline-size:100%;max-inline-size:28rem">
        <um-key-value divided>
          <um-key-value-item label="Кредити">5 ЄКТС</um-key-value-item>
          <um-key-value-item label="Формат">Змішаний</um-key-value-item>
        </um-key-value>
      </div>
    `),
  )
}

export function bannerPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Semantic colors', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.5rem">
        <um-banner label="General update">Fall timetable is now available in the portal.</um-banner>
        <um-banner label="New release" color="primary">Semester enrollment opens on Monday at 09:00.</um-banner>
        <um-banner label="Migration complete" color="success">All course archives were verified with zero errors.</um-banner>
        <um-banner label="Maintenance" color="warning">Scheduled maintenance tonight from 23:00 to 23:30 UTC.</um-banner>
        <um-banner label="Service outage" color="danger">Video uploads are temporarily degraded.</um-banner>
      </div>
    `),
    section('Dismissible with actions', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.75rem" id="banner-dismiss-demo">
        <um-banner id="dismissible-banner" label="Maintenance notice" color="warning" dismissible close-label="Hide maintenance notice">
          Read-only mode starts in 30 minutes while backups complete.
          <um-button slot="actions" size="sm" variant="bordered" color="warning" id="banner-details-btn">View schedule</um-button>
        </um-banner>
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
          <um-button size="sm" variant="flat" id="banner-restore-btn">Restore banner</um-button>
          <output id="banner-status" aria-live="polite" style="font-size:0.875rem">Banner visible.</output>
        </div>
      </div>
    `),
    section('RTL dismissible banner', `
      <div dir="rtl" style="inline-size:100%">
        <um-banner label="Оголошення" color="primary" dismissible close-label="Сховати оголошення">
          Реєстрація на осінній семестр триває до п’ятниці.
        </um-banner>
      </div>
    `),
  )

  const host = c.querySelector<HTMLElement>('#banner-dismiss-demo')!
  const status = c.querySelector<HTMLOutputElement>('#banner-status')!
  const restoreBtn = c.querySelector<HTMLElement>('#banner-restore-btn')!
  let dismissCount = 0

  const bindBanner = (banner: HTMLElement) => {
    banner.addEventListener('um-dismiss', () => {
      dismissCount++
      status.textContent = `Dismissed (${dismissCount}x).`
    })
    banner.querySelector('#banner-details-btn')?.addEventListener('click', () => {
      status.textContent = 'Schedule details requested.'
    })
  }

  bindBanner(c.querySelector<HTMLElement>('#dismissible-banner')!)
  restoreBtn.addEventListener('click', () => {
    const existing = host.querySelector('#dismissible-banner')
    const replacement = document.createElement('um-banner')
    replacement.id = 'dismissible-banner'
    replacement.setAttribute('label', 'Maintenance notice')
    replacement.setAttribute('color', 'warning')
    replacement.setAttribute('dismissible', '')
    replacement.setAttribute('close-label', 'Hide maintenance notice')
    replacement.innerHTML = `
      Read-only mode starts in 30 minutes while backups complete.
      <um-button slot="actions" size="sm" variant="bordered" color="warning" id="banner-details-btn">View schedule</um-button>
    `
    if (existing) existing.replaceWith(replacement)
    else host.prepend(replacement)
    bindBanner(replacement)
    status.textContent = 'Banner restored.'
  })
}

export function sidebarNavPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Grouped navigation with active selection', `
      <div style="inline-size:18rem;max-inline-size:100%;${frameStyle}">
        <um-sidebar-nav label="Course workspace" id="demo-sidebar-nav">
          <um-sidebar-nav-group title="Curriculum" default-open>
            <um-nav-link href="#courses" active>Courses</um-nav-link>
            <um-nav-link href="#modules">Modules</um-nav-link>
            <um-nav-link href="#assignments">Assignments</um-nav-link>
          </um-sidebar-nav-group>
          <um-sidebar-nav-group title="People" default-open>
            <um-nav-link href="#students">Students</um-nav-link>
            <um-nav-link href="#instructors">Instructors</um-nav-link>
          </um-sidebar-nav-group>
          <um-sidebar-nav-group title="Settings">
            <um-nav-link href="#roles">Roles &amp; access</um-nav-link>
            <um-nav-link href="#archive" disabled>Archive</um-nav-link>
          </um-sidebar-nav-group>
        </um-sidebar-nav>
      </div>
      <output id="sidebar-nav-status" aria-live="polite" style="font-size:0.875rem">Active route: Courses</output>
    `),
    section('RTL sidebar navigation', `
      <div dir="rtl" style="inline-size:18rem;max-inline-size:100%;${frameStyle}">
        <um-sidebar-nav label="Розділи курсу">
          <um-sidebar-nav-group title="Навчання" default-open>
            <um-nav-link href="#rtl-courses" active>Курси</um-nav-link>
            <um-nav-link href="#rtl-schedule">Розклад</um-nav-link>
          </um-sidebar-nav-group>
          <um-sidebar-nav-group title="Налаштування">
            <um-nav-link href="#rtl-roles">Ролі</um-nav-link>
          </um-sidebar-nav-group>
        </um-sidebar-nav>
      </div>
    `),
  )

  const nav = c.querySelector<HTMLElement>('#demo-sidebar-nav')!
  const status = c.querySelector<HTMLOutputElement>('#sidebar-nav-status')!
  nav.addEventListener('click', event => {
    const link = (event.target as Element | null)?.closest('um-nav-link')
    if (!link) return
    event.preventDefault()
    if (link.hasAttribute('disabled')) return
    for (const candidate of nav.querySelectorAll('um-nav-link')) {
      candidate.toggleAttribute('active', candidate === link)
    }
    status.textContent = `Active route: ${link.textContent?.trim()}`
  })
}

export function floatingActionPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Contained fixed placements (click to test)', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.75rem">
        <div style="${fabStageStyle}" id="fab-stage-primary">
          <p style="margin:0;font-size:0.875rem;opacity:0.8">
            Each stage uses <code>contain: layout; transform: translateZ(0)</code> so <code>position: fixed</code> stays local to the preview card.
          </p>
          <um-floating-action id="fab-add" label="Add course" extended placement="bottom-end" color="primary">
            <span slot="icon">+</span>
          </um-floating-action>
          <um-floating-action id="fab-help" label="Quick help" placement="bottom-start" color="secondary" size="sm">
            <span slot="icon">?</span>
          </um-floating-action>
          <um-floating-action id="fab-disabled" label="Archive" placement="top-end" color="danger" disabled>
            <span slot="icon">&times;</span>
          </um-floating-action>
        </div>
        <output id="fab-status" aria-live="polite" style="font-size:0.875rem">Actions triggered: 0</output>
      </div>
    `),
    section('Sizes and semantic colors', `
      <div style="inline-size:100%">
        <um-grid min-item-width="200" gap="12">
          <div style="${fabStageStyle};min-block-size:7rem">
            <span style="font-size:0.8125rem;opacity:0.75">sm · success · top-start</span>
            <um-floating-action label="Publish" size="sm" color="success" placement="top-start">
              <span slot="icon">&#10003;</span>
            </um-floating-action>
          </div>
          <div style="${fabStageStyle};min-block-size:7rem">
            <span style="font-size:0.8125rem;opacity:0.75">lg · warning · extended</span>
            <um-floating-action label="New alert" size="lg" color="warning" extended placement="bottom-end">
              <span slot="icon">!</span>
            </um-floating-action>
          </div>
        </um-grid>
      </div>
    `),
    section('RTL logical placement (bottom-end aligns left)', `
      <div dir="rtl" style="${fabStageStyle};min-block-size:7.5rem">
        <p style="margin:0;font-size:0.875rem;opacity:0.8">У режимі RTL <code>bottom-end</code> переміщується до лівого нижнього кута.</p>
        <um-floating-action label="Додати курс" extended placement="bottom-end" color="primary">
          <span slot="icon">+</span>
        </um-floating-action>
      </div>
    `),
  )

  let count = 0
  const status = c.querySelector<HTMLOutputElement>('#fab-status')!
  const record = (name: string) => {
    count++
    status.textContent = `Actions triggered: ${count} (last: ${name})`
  }
  c.querySelector('#fab-add')!.addEventListener('click', () => record('Add course'))
  c.querySelector('#fab-help')!.addEventListener('click', () => record('Quick help'))
  c.querySelector('#fab-disabled')!.addEventListener('click', () => record('Archive (unexpected)'))
}

export function tagPreview(c: HTMLElement) {
  const initialTags = [
    { label: 'TypeScript', color: 'primary' },
    { label: 'Accessibility', color: 'success' },
    { label: 'Design systems', color: 'secondary' },
    { label: 'Draft', color: 'warning' },
  ] as const

  c.innerHTML = showcase(
    section('Removable tags (composed with Chip)', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.75rem">
        <div id="tag-list" style="display:flex;flex-wrap:wrap;gap:0.5rem"></div>
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
          <um-button size="sm" variant="flat" id="tag-restore">Restore all tags</um-button>
          <output id="tag-status" aria-live="polite" style="font-size:0.875rem"></output>
        </div>
      </div>
    `),
    section('Static and disabled tags', `
      <um-stack direction="horizontal" gap="8" wrap>
        <um-chip variant="bordered" radius="sm" size="sm">Required</um-chip>
        <um-chip variant="dot" color="success" radius="sm" size="sm">Active</um-chip>
        <um-chip variant="flat" color="danger" radius="sm" size="sm" closeable disabled>Locked</um-chip>
      </um-stack>
    `),
  )

  const list = c.querySelector<HTMLElement>('#tag-list')!
  const status = c.querySelector<HTMLOutputElement>('#tag-status')!
  const renderTags = () => {
    list.replaceChildren()
    for (const tag of initialTags) {
      const chip = document.createElement('um-chip')
      chip.setAttribute('variant', 'flat')
      chip.setAttribute('color', tag.color)
      chip.setAttribute('radius', 'sm')
      chip.setAttribute('size', 'sm')
      chip.setAttribute('closeable', '')
      chip.textContent = tag.label
      chip.addEventListener('um-close', () => {
        chip.remove()
        status.textContent = `Removed "${tag.label}". Remaining: ${list.children.length}.`
      })
      list.append(chip)
    }
    status.textContent = `Showing ${initialTags.length} tags.`
  }
  renderTags()
  c.querySelector('#tag-restore')!.addEventListener('click', renderTags)
}

export function counterPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Bounded seat counter (composed with NumberInput)', `
      <div style="inline-size:18rem;max-inline-size:100%;display:flex;flex-direction:column;gap:0.75rem">
        <um-number-input id="counter-seats" variant="bordered" label="Seats reserved" name="seats" min="0" max="20" step="1" value="3"></um-number-input>
        <output id="counter-status" aria-live="polite" style="font-size:0.875rem">Current count: 3</output>
      </div>
    `),
    section('Decimal step and disabled states', `
      <div style="inline-size:100%">
        <um-grid min-item-width="200" gap="12">
          <um-number-input variant="bordered" label="Credits (0.5 step)" min="0.5" max="15" step="0.5" value="2.5"></um-number-input>
          <um-number-input variant="bordered" label="Locked count" value="10" disabled></um-number-input>
          <um-number-input variant="bordered" label="Read-only count" value="12" readonly></um-number-input>
        </um-grid>
      </div>
    `),
  )

  const counter = c.querySelector<HTMLElement>('#counter-seats')!
  const status = c.querySelector<HTMLOutputElement>('#counter-status')!
  counter.addEventListener('um-value-change', event => {
    const value = (event as CustomEvent<{ value: string }>).detail.value
    status.textContent = `Current count: ${value || '(empty)'}`
  })
}

/* ── Divider ──────────────────────────────────── */

export function dividerPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Horizontal',
      `<div style="width:100%">
        <p style="margin:0 0 8px 0">Above the divider</p>
        <um-divider></um-divider>
        <p style="margin:8px 0 0 0">Below the divider</p>
      </div>`
    ),
    section('Vertical',
      `<div style="display:flex;align-items:center;height:40px;gap:12px">
        <span>Left</span>
        <um-divider orientation="vertical"></um-divider>
        <span>Center</span>
        <um-divider orientation="vertical"></um-divider>
        <span>Right</span>
      </div>`
    ),
    section('Colors',
      COLORS.map(color =>
        item(color, `<div style="width:180px"><um-divider color="${color}"></um-divider></div>`)
      ).join('')
    ),
  )
}

/* ── Spacer ───────────────────────────────────── */

export function spacerPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Block spacer (y)',
      `<div style="display:flex;flex-direction:column;align-items:stretch;background:var(--bg-surface);border:1px dashed var(--border);border-radius:8px;padding:8px">
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Above</div>
        <um-spacer y="24"></um-spacer>
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Below (24px)</div>
      </div>`
    ),
    section('Inline spacer (x)',
      `<div style="display:flex;align-items:center;background:var(--bg-surface);border:1px dashed var(--border);border-radius:8px;padding:8px">
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Left</div>
        <um-spacer x="40" inline></um-spacer>
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Right (40px gap)</div>
      </div>`
    ),
  )
}

/* ── ScrollArea (scroll-shadow) ───────────────── */

export function scrollAreaPreview(c: HTMLElement) {
  const tallContent = Array.from({length: 30}, (_, i) =>
    `<div style="padding:8px 12px;border-bottom:1px solid var(--border)">Row ${i + 1}</div>`
  ).join('')
  const wideContent = Array.from({length: 30}, (_, i) =>
    `<div style="padding:8px 12px;border-right:1px solid var(--border);min-width:120px">Col ${i + 1}</div>`
  ).join('')

  c.innerHTML = showcase(
    section('Vertical',
      `<um-scroll-shadow label="Scrollable rows" style="height:180px;width:240px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px">
        ${tallContent}
      </um-scroll-shadow>`
    ),
    section('Horizontal',
      `<um-scroll-shadow label="Scrollable columns" orientation="horizontal" style="height:60px;width:360px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px">
        <div style="display:flex">${wideContent}</div>
      </um-scroll-shadow>`
    ),
    section('Custom shadow size',
      `<um-scroll-shadow label="Custom shadow rows" size="60" style="height:180px;width:240px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px">
        ${tallContent}
      </um-scroll-shadow>`
    ),
  )
}
