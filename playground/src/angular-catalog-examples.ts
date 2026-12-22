import '@angular/compiler'
import {
  type AfterViewInit,
  Component,
  createComponent,
  ElementRef,
  inject,
  provideZonelessChangeDetection,
  signal,
  type Type,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { UmBanner } from '@umstack/angular/banner'
import { UmCalendar } from '@umstack/angular/calendar'
import { UmCheckbox } from '@umstack/angular/checkbox'
import { UmCheckboxGroup } from '@umstack/angular/checkbox-group'
import { UmDateInput } from '@umstack/angular/date-input'
import { UmFloatingAction } from '@umstack/angular/floating-action'
import {
  injectAnnouncer,
  injectCopy,
  injectDebouncedValue,
  injectDisclosure,
  injectElementSize,
  injectHotkey,
  injectInteractOutside,
  injectMediaQuery,
  injectReducedMotion,
} from '@umstack/angular/hooks'
import { UmKeyValue, UmKeyValueItem } from '@umstack/angular/key-value'
import { UmAspectRatio, UmContainer, UmGrid, UmStack } from '@umstack/angular/layout'
import { UmMultiAutocomplete } from '@umstack/angular/multi-autocomplete'
import { UmNavLink } from '@umstack/angular/nav-link'
import { UmPagination } from '@umstack/angular/pagination'
import { UmSidebarNav, UmSidebarNavGroup } from '@umstack/angular/sidebar-nav'
import { UmTimeline, UmTimelineItem } from '@umstack/angular/timeline'
import {
  calendarRange,
  type CatalogKind,
  cities,
  courseDetails,
  courses,
  inviteCode,
  milestones,
} from './catalog-example-data'

const frameStyle =
  'border:1px dashed var(--um-default-300, #d4d4d8);border-radius:var(--um-radius-medium, 8px);padding:0.75rem'
const tileStyle =
  'padding:0.5rem 0.75rem;border-radius:var(--um-radius-medium, 8px);border:1px solid var(--um-default-200, #e4e4e7);background:var(--um-content1, #ffffff);font-size:0.875rem'
const fabStageStyle =
  'position:relative;contain:layout;transform:translateZ(0);min-block-size:10.5rem;inline-size:100%;max-inline-size:26rem;border:1px dashed var(--um-default-300, #d4d4d8);border-radius:var(--um-radius-large, 12px);padding:1rem;background:var(--um-content1, #ffffff);overflow:hidden'
const panelStyle =
  'padding:0.75rem;border-radius:var(--um-radius-medium, 8px);border:1px solid var(--um-primary, #006fee);background:var(--um-content1, #ffffff);font-size:0.875rem'
const measuredStyle =
  'max-inline-size:100%;min-block-size:3.5rem;padding:0.5rem 0.75rem;border:1px dashed var(--um-primary, #006fee);border-radius:var(--um-radius-medium, 8px);background:var(--um-content1, #ffffff);font-size:0.875rem'

class StackHost {
  readonly courses = courses
  readonly frameStyle = frameStyle
  readonly tileStyle = tileStyle
  readonly selected = signal('')
}
Component({
  standalone: true,
  imports: [UmStack],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:100%">
      <strong>Angular stack — vertical (gap 8)</strong>
      <div [style]="frameStyle">
        <um-stack [gap]="8">
          @for (course of courses; track course) {
            <div [style]="tileStyle">{{ course }}</div>
          }
        </um-stack>
      </div>
      <strong>Angular stack — horizontal (wrap, space-between)</strong>
      <div [style]="frameStyle">
        <um-stack direction="horizontal" [gap]="12" align="center" justify="between" [wrap]="true">
          @for (course of courses; track course) {
            <button type="button" [style]="tileStyle" (click)="selected.set(course)">{{ course }}</button>
          }
        </um-stack>
      </div>
      <output aria-live="polite">
        {{ selected() ? 'Selected course: ' + selected() : courses.length + ' courses in vertical and horizontal stacks.' }}
      </output>
    </div>
  `,
})(StackHost)

class GridHost {
  readonly courses = courses
  readonly tileStyle = tileStyle
  readonly selected = signal('')
}
Component({
  standalone: true,
  imports: [UmGrid],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:100%">
      <strong>Angular grid — 2 columns</strong>
      <um-grid [columns]="2" [gap]="12">
        @for (course of courses; track course) {
          <div [style]="tileStyle">{{ course }}</div>
        }
      </um-grid>
      <strong>Angular grid — auto-fit (min 140px)</strong>
      <um-grid [minItemWidth]="140" [gap]="12">
        @for (course of courses; track course) {
          <button type="button" [style]="tileStyle" (click)="selected.set(course)">{{ course }}</button>
        }
      </um-grid>
      <output aria-live="polite">
        {{ selected() ? 'Selected grid course: ' + selected() : courses.length + ' courses in fixed and auto-fit grids.' }}
      </output>
    </div>
  `,
})(GridHost)

class ContainerHost {
  readonly courses = courses
  readonly frameStyle = frameStyle
  readonly tileStyle = tileStyle
}
Component({
  standalone: true,
  imports: [UmContainer],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:100%">
      <strong>Angular container — sm, md, and flush md</strong>
      <div [style]="frameStyle">
        <um-container size="sm">
          <div [style]="tileStyle">size="sm": {{ courses[0] }} &amp; {{ courses[1] }}</div>
        </um-container>
      </div>
      <div [style]="frameStyle">
        <um-container size="md">
          <div [style]="tileStyle">size="md": {{ courses.join(' · ') }}</div>
        </um-container>
      </div>
      <div [style]="frameStyle">
        <um-container size="md" [flush]="true">
          <div [style]="tileStyle">size="md" flush: {{ courses.join(' · ') }}</div>
        </um-container>
      </div>
      <output aria-live="polite">Container variants: sm, md, and flush md ({{ courses.length }} courses).</output>
    </div>
  `,
})(ContainerHost)

class AspectRatioHost {
  readonly frames = [
    { ratio: '16 / 9', label: '16 / 9', alt: `${courses[0]} 16 by 9 course thumbnail` },
    { ratio: '4 / 3', label: '4 / 3', alt: `${courses[1]} 4 by 3 lecture preview` },
    { ratio: 1, label: '1 / 1', alt: `${courses[2]} square course badge` },
  ]
}
Component({
  standalone: true,
  imports: [UmAspectRatio],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:100%">
      <strong>Angular aspect ratio</strong>
      <div style="display:flex;gap:1rem;flex-wrap:wrap">
        @for (frame of frames; track frame.label) {
          <div style="inline-size:10.5rem;max-inline-size:100%">
            <div style="font-size:0.8125rem;margin-block-end:0.25rem">{{ frame.label }}</div>
            <div style="border-radius:8px;overflow:hidden">
              <um-aspect-ratio [ratio]="frame.ratio">
                <img src="/avatar-demo.svg" [alt]="frame.alt" />
              </um-aspect-ratio>
            </div>
          </div>
        }
      </div>
      <output aria-live="polite">Showing {{ frames.length }} aspect ratio frames (16 / 9, 4 / 3, 1 / 1).</output>
    </div>
  `,
})(AspectRatioHost)

class TimelineHost {
  readonly milestones = milestones
  readonly currentIndex = 1
}
Component({
  standalone: true,
  imports: [UmTimeline, UmTimelineItem],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-inline-size:30rem">
      <strong>Angular timeline</strong>
      <ol um-timeline label="Angular course timeline">
        @for (step of milestones; track step.title; let i = $index) {
          <li
            um-timeline-item
            [title]="step.title"
            [time]="step.time"
            [color]="step.color"
            [current]="i === currentIndex"
          >{{ step.description }}</li>
        }
      </ol>
      <output aria-live="polite">
        Current milestone: {{ milestones[currentIndex].title }} ({{ milestones[currentIndex].time }}).
      </output>
    </div>
  `,
})(TimelineHost)

class KeyValueHost {
  readonly details = courseDetails
}
Component({
  standalone: true,
  imports: [UmKeyValue, UmKeyValueItem],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-inline-size:28rem">
      <strong>Angular course details</strong>
      <dl um-key-value [divided]="true">
        @for (detail of details; track detail.label) {
          <div um-key-value-item [label]="detail.label">{{ detail.value }}</div>
        }
      </dl>
      <output aria-live="polite">{{ details.length }} divided key-value rows.</output>
    </div>
  `,
})(KeyValueHost)

class BannerHost {
  readonly course = courses[0]
  readonly visible = signal(true)
  readonly status = signal('Banner visible.')

  onAction(): void {
    this.status.set('Action triggered: View schedule.')
  }

  onDismiss(): void {
    this.visible.set(false)
    this.status.set('Banner dismissed.')
  }

  restore(): void {
    this.visible.set(true)
    this.status.set('Banner restored.')
  }
}
Component({
  standalone: true,
  imports: [UmBanner],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:100%">
      <strong>Angular banner</strong>
      @if (visible()) {
        <um-banner
          label="Angular course notice"
          color="warning"
          [dismissible]="true"
          closeLabel="Dismiss Angular notice"
          (dismiss)="onDismiss()"
        >
          {{ course }} enrollment closes this Friday.
          <button actions type="button" (click)="onAction()">View schedule</button>
        </um-banner>
      }
      <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
        <button type="button" (click)="restore()">Restore banner</button>
        <output aria-live="polite">{{ status() }}</output>
      </div>
    </div>
  `,
})(BannerHost)

class FloatingActionHost {
  readonly fabStageStyle = fabStageStyle
  readonly count = signal(0)
  readonly status = signal('No actions triggered yet.')

  onAction(): void {
    const next = this.count() + 1
    this.count.set(next)
    this.status.set(`Action triggered (${next}): Angular add course.`)
  }
}
Component({
  standalone: true,
  imports: [UmFloatingAction],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:100%">
      <strong>Angular floating action</strong>
      <div [style]="fabStageStyle">
        <p style="margin:0;font-size:0.875rem">Contained floating action stage.</p>
        <um-floating-action
          label="Angular add course"
          [extended]="true"
          placement="bottom-end"
          color="primary"
          (action)="onAction()"
        >
          <span icon>+</span>
        </um-floating-action>
      </div>
      <output aria-live="polite">{{ status() }}</output>
    </div>
  `,
})(FloatingActionHost)

class SidebarNavHost {
  readonly courses = courses
  readonly active = signal(courses[0])

  select(event: MouseEvent, item: string): void {
    event.preventDefault()
    this.active.set(item)
  }
}
Component({
  standalone: true,
  imports: [UmSidebarNav, UmSidebarNavGroup, UmNavLink],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;inline-size:18rem;max-inline-size:100%">
      <strong>Angular sidebar navigation</strong>
      <um-sidebar-nav label="Angular course navigation">
        <um-sidebar-nav-group title="Courses" [defaultOpen]="true">
          @for (course of courses; track course) {
            <um-nav-link
              href="#/components/sidebar-nav"
              [active]="active() === course"
              (activated)="select($event, course)"
            >{{ course }}</um-nav-link>
          }
        </um-sidebar-nav-group>
        <um-sidebar-nav-group title="Settings">
          <um-nav-link
            href="#/components/sidebar-nav"
            [active]="active() === 'Grading'"
            (activated)="select($event, 'Grading')"
          >Grading</um-nav-link>
          <um-nav-link
            href="#/components/sidebar-nav"
            [active]="active() === 'Access'"
            (activated)="select($event, 'Access')"
          >Access</um-nav-link>
        </um-sidebar-nav-group>
      </um-sidebar-nav>
      <output aria-live="polite">Active section: {{ active() }}</output>
    </div>
  `,
})(SidebarNavHost)

class CalendarHost {
  readonly range = calendarRange
  readonly value = signal(calendarRange.defaultValue)
}
Component({
  standalone: true,
  imports: [UmCalendar],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem">
      <strong>Angular calendar</strong>
      <um-calendar
        label="Angular course calendar"
        description="Choose a date between 7 September and 30 October 2026."
        [locale]="range.locale"
        [min]="range.min"
        [max]="range.max"
        [value]="value()"
        (valueChange)="value.set($event)"
      />
      <output aria-live="polite">Selected date: {{ value() }}</output>
    </div>
  `,
})(CalendarHost)

class DateInputHost {
  readonly range = calendarRange
  readonly value = signal(calendarRange.defaultValue)
  readonly submitted = signal('Not submitted')

  onSubmit(event: SubmitEvent): void {
    event.preventDefault()
    const formData = new FormData(event.target as HTMLFormElement)
    this.submitted.set(String(formData.get('courseDate') ?? '') || 'empty')
  }

  onReset(): void {
    this.value.set(calendarRange.defaultValue)
    this.submitted.set('Reset')
  }
}
Component({
  standalone: true,
  imports: [UmDateInput],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-inline-size:22rem">
      <form
        style="display:flex;flex-direction:column;gap:0.75rem"
        (submit)="onSubmit($event)"
        (reset)="onReset()"
      >
        <um-date-input
          name="courseDate"
          label="Angular course date"
          description="Enter a date between 7 September and 30 October 2026."
          [locale]="range.locale"
          [min]="range.min"
          [max]="range.max"
          [value]="value()"
          [clearable]="true"
          (valueChange)="value.set($event)"
        />
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button type="submit">Submit date</button>
          <button type="reset">Reset date</button>
        </div>
      </form>
      <output aria-live="polite">Value: {{ value() || 'empty' }} · FormData: {{ submitted() }}</output>
    </div>
  `,
})(DateInputHost)

class MultiAutocompleteHost {
  readonly cities = cities
  readonly selected = signal<string[]>(['kyiv'])
}
Component({
  standalone: true,
  imports: [UmMultiAutocomplete],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-inline-size:24rem">
      <um-multi-autocomplete
        name="cities"
        label="Angular study cities"
        placeholder="Filter cities"
        description="Select one or more cities."
        [items]="cities"
        [value]="selected()"
        [clearable]="true"
        (selectionChange)="selected.set($event)"
      />
      <output aria-live="polite">
        Selected cities: {{ selected().length ? selected().join(', ') : 'none' }}
      </output>
    </div>
  `,
})(MultiAutocompleteHost)

class CheckboxGroupHost {
  readonly courses = courses
  readonly defaultSelected = [courses[0].toLowerCase()]
  readonly selected = signal<string[]>([...this.defaultSelected])
  readonly submitted = signal('Not submitted')

  onSubmit(event: SubmitEvent): void {
    event.preventDefault()
    const values = new FormData(event.target as HTMLFormElement).getAll('courses').map(String)
    this.submitted.set(values.length ? values.join(', ') : 'none')
  }

  onReset(): void {
    this.selected.set([...this.defaultSelected])
    this.submitted.set('Reset')
  }
}
Component({
  standalone: true,
  imports: [UmCheckboxGroup, UmCheckbox],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-inline-size:24rem">
      <form
        style="display:flex;flex-direction:column;gap:0.75rem"
        (submit)="onSubmit($event)"
        (reset)="onReset()"
      >
        <um-checkbox-group
          name="courses"
          label="Angular required courses"
          description="Choose at least one course."
          [defaultValue]="defaultSelected"
          [required]="true"
          (valueChange)="selected.set($event)"
        >
          @for (course of courses; track course) {
            <um-checkbox [value]="course.toLowerCase()">{{ course }}</um-checkbox>
          }
        </um-checkbox-group>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button type="submit">Submit courses</button>
          <button type="reset">Reset courses</button>
        </div>
      </form>
      <output aria-live="polite">
        Selected: {{ selected().length ? selected().join(', ') : 'none' }} · Submitted: {{ submitted() }}
      </output>
    </div>
  `,
})(CheckboxGroupHost)

class PaginationHost {
  readonly page = signal(1)
}
Component({
  standalone: true,
  imports: [UmPagination],
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem">
      <strong>Angular pagination</strong>
      <um-pagination
        label="Angular pages"
        [total]="12"
        [page]="page()"
        [showControls]="true"
        (pageChange)="page.set($event)"
      />
      <output aria-live="polite">Page {{ page() }} of 12</output>
    </div>
  `,
})(PaginationHost)

class HooksHost implements AfterViewInit {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef)
  readonly toggleEl = signal<HTMLElement | null>(null)
  readonly panelEl = signal<HTMLElement | null>(null)
  readonly measuredEl = signal<HTMLElement | null>(null)

  readonly disclosure = injectDisclosure()
  readonly code = signal(inviteCode)
  readonly copy = injectCopy(this.code, {
    onCopy: (text) => this.status.set(`Copied ${text}`),
    onCopyError: () => this.status.set('Clipboard unavailable'),
  })
  readonly query = signal('')
  readonly debounced = injectDebouncedValue(this.query, 200)
  readonly size = injectElementSize(this.measuredEl)
  readonly announcer = injectAnnouncer()
  readonly isWide = injectMediaQuery('(min-width: 48rem)')
  readonly reducedMotion = injectReducedMotion()

  readonly status = signal('Panel closed.')
  readonly boxWidth = signal('180px')
  readonly announcementCount = signal(0)
  readonly panelStyle = panelStyle
  readonly measuredStyle = measuredStyle
  readonly round = Math.round

  readonly hotkeyBinding = injectHotkey('mod+shift+e', () => {
    this.disclosure.toggle()
    this.status.set(
      this.disclosure.isOpen() ? 'Panel opened via Mod+Shift+E.' : 'Panel closed via Mod+Shift+E.',
    )
  })

  readonly outsideBinding = injectInteractOutside(
    [this.panelEl, this.toggleEl],
    () => {
      this.disclosure.close()
      this.status.set('Panel closed via outside press.')
    },
    { disabled: () => !this.disclosure.isOpen() },
  )

  ngAfterViewInit(): void {
    const root = this.hostRef.nativeElement
    this.toggleEl.set(root.querySelector<HTMLElement>('[data-hook="toggle"]'))
    this.panelEl.set(root.querySelector<HTMLElement>('[data-hook="panel"]'))
    this.measuredEl.set(root.querySelector<HTMLElement>('[data-hook="measured"]'))
  }

  togglePanel(): void {
    this.disclosure.toggle()
    this.status.set(this.disclosure.isOpen() ? 'Panel opened.' : 'Panel closed.')
  }

  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value)
  }

  announce(): void {
    const next = this.announcementCount() + 1
    this.announcementCount.set(next)
    const message = `Angular course status updated (${next})`
    this.announcer.announce(message, 'polite')
    this.status.set(`Announced: ${message}`)
  }
}
Component({
  standalone: true,
  template: `
    <div style="display:flex;flex-direction:column;gap:0.75rem;max-inline-size:32rem">
      <strong>Angular hooks (inject*)</strong>
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
        <button
          type="button"
          data-hook="toggle"
          [attr.aria-expanded]="disclosure.isOpen()"
          (click)="togglePanel()"
        >{{ disclosure.isOpen() ? 'Close' : 'Open' }} panel (Mod+Shift+E)</button>
        <button type="button" (click)="copy.copy()">Copy {{ code() }} ({{ copy.state() }})</button>
        <button type="button" (click)="announce()">Announce</button>
      </div>
      <div data-hook="panel" [hidden]="!disclosure.isOpen()" [style]="panelStyle">
        Disclosure panel controlled by <code>injectDisclosure</code>, <code>injectHotkey</code>, and <code>injectInteractOutside</code>.
      </div>
      <label style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
        <span>Angular debounced filter</span>
        <input type="text" [value]="query()" placeholder="Type to debounce" (input)="onQuery($event)" />
      </label>
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
        <button type="button" (click)="boxWidth.set('180px')">180px</button>
        <button type="button" (click)="boxWidth.set('280px')">280px</button>
        <div data-hook="measured" [style]="'inline-size:' + boxWidth() + ';' + measuredStyle">
          Measured box: {{ round(size().width) }} × {{ round(size().height) }} px
        </div>
      </div>
      <div style="font-size:0.875rem">
        Debounced: <strong>{{ debounced() || '—' }}</strong> ·
        Viewport ≥ 48rem: <strong>{{ isWide() ? 'wide' : 'narrow' }}</strong> ·
        Reduced motion: <strong>{{ reducedMotion() ? 'reduced' : 'standard' }}</strong>
      </div>
      <output aria-live="polite">{{ status() }}</output>
    </div>
  `,
})(HooksHost)

const hosts: Record<CatalogKind, Type<unknown>> = {
  stack: StackHost,
  grid: GridHost,
  container: ContainerHost,
  'aspect-ratio': AspectRatioHost,
  timeline: TimelineHost,
  'key-value': KeyValueHost,
  banner: BannerHost,
  'floating-action': FloatingActionHost,
  'sidebar-nav': SidebarNavHost,
  calendar: CalendarHost,
  'date-input': DateInputHost,
  'multi-autocomplete': MultiAutocompleteHost,
  'checkbox-group': CheckboxGroupHost,
  pagination: PaginationHost,
  hooks: HooksHost,
}

export async function mount(container: HTMLElement, kind: CatalogKind): Promise<() => void> {
  const app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  })
  const host = document.createElement('div')
  container.append(host)
  let ref: ReturnType<typeof createComponent>
  try {
    ref = createComponent(hosts[kind], {
      environmentInjector: app.injector,
      hostElement: host,
    })
    app.attachView(ref.hostView)
    app.tick()
  } catch (error) {
    app.destroy()
    container.replaceChildren()
    throw error
  }

  let destroyed = false
  return () => {
    if (destroyed) return
    destroyed = true
    ref.destroy()
    app.destroy()
    container.replaceChildren()
  }
}
