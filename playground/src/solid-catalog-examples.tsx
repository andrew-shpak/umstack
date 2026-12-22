/** @jsxImportSource @solidjs/web */
import { createSignal, For, Match, Show, Switch } from 'solid-js'
import { render, type JSX } from '@solidjs/web'
import { AspectRatio, Container, Grid, Stack } from '@umstack/solid/layout'
import { Timeline, TimelineItem } from '@umstack/solid/timeline'
import { KeyValue, KeyValueItem } from '@umstack/solid/key-value'
import { Banner } from '@umstack/solid/banner'
import { FloatingAction } from '@umstack/solid/floating-action'
import { SidebarNav, SidebarNavGroup } from '@umstack/solid/sidebar-nav'
import { NavLink } from '@umstack/solid/nav-link'
import { Calendar } from '@umstack/solid/calendar'
import { DateInput } from '@umstack/solid/date-input'
import { MultiAutocomplete } from '@umstack/solid/multi-autocomplete'
import { CheckboxGroup } from '@umstack/solid/checkbox-group'
import { Checkbox } from '@umstack/solid/checkbox'
import { Pagination } from '@umstack/solid/pagination'
import {
  useAnnouncer,
  useCopy,
  useDebouncedValue,
  useDisclosure,
  useElementSize,
  useHotkey,
  useInteractOutside,
  useMediaQuery,
  useReducedMotion,
} from '@umstack/solid/hooks'
import {
  calendarRange,
  cities,
  courseDetails,
  courses,
  inviteCode,
  milestones,
  type CatalogKind,
} from './catalog-example-data'

const tileStyle: JSX.CSSProperties = {
  padding: '0.5rem 0.75rem',
  'border-radius': 'var(--um-radius-medium, 8px)',
  border: '1px solid var(--um-default-200, #e4e4e7)',
  background: 'var(--um-content1, #ffffff)',
  'font-size': '0.875rem',
}

const frameStyle: JSX.CSSProperties = {
  border: '1px dashed var(--um-default-300, #d4d4d8)',
  'border-radius': 'var(--um-radius-medium, 8px)',
  padding: '0.75rem',
  background: 'var(--um-default-50, transparent)',
}

const fabStageStyle: JSX.CSSProperties = {
  position: 'relative',
  contain: 'layout',
  transform: 'translateZ(0)',
  'min-block-size': '10.5rem',
  'inline-size': '100%',
  'max-inline-size': '26rem',
  border: '1px dashed var(--um-default-300, #d4d4d8)',
  'border-radius': 'var(--um-radius-large, 12px)',
  padding: '1rem',
  background: 'var(--um-content1, #ffffff)',
  overflow: 'hidden',
}

function StackDemo() {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid vertical stack (gap 8)</p>
      <div style={frameStyle}>
        <Stack gap={8}>
          <For each={courses}>{course => <div style={tileStyle}>{course}</div>}</For>
        </Stack>
      </div>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid horizontal wrap stack (justify between)</p>
      <div style={frameStyle}>
        <Stack direction="horizontal" gap={12} align="center" justify="between" wrap>
          <For each={courses}>{course => <div style={tileStyle}>{course}</div>}</For>
        </Stack>
      </div>
      <output aria-live="polite">Showing 2 Solid stack variants with {courses.length} courses.</output>
    </div>
  )
}

function GridDemo() {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid 2-column grid</p>
      <Grid columns={2} gap={12}>
        <For each={courses}>{course => <div style={tileStyle}>{course}</div>}</For>
      </Grid>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid auto-fit grid (minItemWidth 140)</p>
      <Grid minItemWidth={140} gap={8}>
        <For each={courses}>{course => <div style={tileStyle}>{course}</div>}</For>
      </Grid>
      <output aria-live="polite">Showing 2 Solid grid variants with {courses.length} courses.</output>
    </div>
  )
}

function ContainerDemo() {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid container variants (sm, md, md flush)</p>
      <div style={frameStyle}>
        <Container size="sm">
          <div style={tileStyle}>size=&quot;sm&quot;: {courses.slice(0, 2).join(' · ')}</div>
        </Container>
      </div>
      <div style={frameStyle}>
        <Container size="md">
          <div style={tileStyle}>size=&quot;md&quot;: {courses.join(' · ')}</div>
        </Container>
      </div>
      <div style={frameStyle}>
        <Container size="md" flush>
          <div style={tileStyle}>size=&quot;md&quot; flush: {courses.join(' · ')}</div>
        </Container>
      </div>
      <output aria-live="polite">Showing 3 Solid container variants.</output>
    </div>
  )
}

function AspectRatioDemo() {
  const variants = [
    { label: '16 / 9', ratio: '16 / 9' as const, alt: `${courses[0]} course cover in 16 by 9 frame` },
    { label: '4 / 3', ratio: '4 / 3' as const, alt: `${courses[1]} lecture slide in 4 by 3 frame` },
    { label: '1 / 1', ratio: 1 as const, alt: `${courses[2]} square course thumbnail` },
  ]
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid aspect ratio variants</p>
      <Grid minItemWidth={140} gap={12}>
        <For each={variants}>{variant => (
          <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.25rem' }}>
            <span style={{ 'font-size': '0.8125rem' }}>{variant.label}</span>
            <div style={{ 'border-radius': '8px', overflow: 'hidden' }}>
              <AspectRatio ratio={variant.ratio}>
                <img src="/avatar-demo.svg" alt={variant.alt} />
              </AspectRatio>
            </div>
          </div>
        )}</For>
      </Grid>
      <output aria-live="polite">Showing 3 Solid aspect ratio frames: 16 / 9, 4 / 3, and 1 / 1.</output>
    </div>
  )
}

function TimelineDemo() {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem', 'max-inline-size': '32rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid course timeline</p>
      <Timeline label="Solid course milestones">
        <For each={milestones}>{item => (
          <TimelineItem
            title={item.title}
            time={item.time}
            color={item.color}
            current={item.title === 'Approved'}
          >
            {item.description}
          </TimelineItem>
        )}</For>
      </Timeline>
      <output aria-live="polite">Current milestone: Approved ({milestones.length} steps).</output>
    </div>
  )
}

function KeyValueDemo() {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem', 'max-inline-size': '28rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid course details</p>
      <KeyValue divided>
        <For each={courseDetails}>{detail => (
          <KeyValueItem label={detail.label}>{detail.value}</KeyValueItem>
        )}</For>
      </KeyValue>
      <output aria-live="polite">Showing {courseDetails.length} divided course details.</output>
    </div>
  )
}

function BannerDemo() {
  const [dismissed, setDismissed] = createSignal(false)
  const [status, setStatus] = createSignal('Banner visible')

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid dismissible banner</p>
      <Show when={!dismissed()}>
        <Banner
          label="Solid enrollment notice"
          color="warning"
          dismissible
          closeLabel="Dismiss Solid enrollment notice"
          onDismiss={() => {
            setDismissed(true)
            setStatus('Banner dismissed')
          }}
          actions={
            <button type="button" onClick={() => setStatus('Course schedule requested')}>
              View schedule
            </button>
          }
        >
          Enrollment closes on Friday for {courses[0]} and {courses[1]}.
        </Banner>
      </Show>
      <Show when={dismissed()}>
        <div>
          <button
            type="button"
            onClick={() => {
              setDismissed(false)
              setStatus('Banner restored')
            }}
          >
            Restore Solid banner
          </button>
        </div>
      </Show>
      <output aria-live="polite">{status()}</output>
    </div>
  )
}

function FloatingActionDemo() {
  const [count, setCount] = createSignal(0)

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid floating action</p>
      <div style={fabStageStyle}>
        <p style={{ margin: 0, 'font-size': '0.875rem' }}>
          Contained stage for the extended floating action button.
        </p>
        <FloatingAction
          label="Solid add course"
          extended
          placement="bottom-end"
          color="primary"
          icon={<span>+</span>}
          onClick={() => setCount(n => n + 1)}
        />
      </div>
      <output aria-live="polite">
        {count() === 0 ? 'No action triggered yet.' : `Solid add course triggered ${count()} time(s).`}
      </output>
    </div>
  )
}

function SidebarNavDemo() {
  const [active, setActive] = createSignal(courses[0]!)
  const [groupOpen, setGroupOpen] = createSignal(false)

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem', 'max-inline-size': '18rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid sidebar navigation</p>
      <div style={frameStyle}>
        <SidebarNav label="Solid course sidebar">
          <SidebarNavGroup title="Core courses" defaultOpen>
            <For each={courses.slice(0, 2)}>{course => (
              <NavLink
                href="#/components/sidebar-nav"
                active={active() === course}
                onClick={event => {
                  event.preventDefault()
                  setActive(course)
                }}
              >
                {course}
              </NavLink>
            )}</For>
          </SidebarNavGroup>
          <SidebarNavGroup
            title="Electives"
            onToggle={event => setGroupOpen(event.currentTarget.open)}
          >
            <For each={courses.slice(2)}>{course => (
              <NavLink
                href="#/components/sidebar-nav"
                active={active() === course}
                onClick={event => {
                  event.preventDefault()
                  setActive(course)
                }}
              >
                {course}
              </NavLink>
            )}</For>
          </SidebarNavGroup>
        </SidebarNav>
      </div>
      <output aria-live="polite">
        Active: {active()}; Electives: {groupOpen() ? 'open' : 'closed'}
      </output>
    </div>
  )
}

function CalendarDemo() {
  const [value, setValue] = createSignal(calendarRange.defaultValue)

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid calendar</p>
      <Calendar
        label="Solid course calendar"
        value={value()}
        locale={calendarRange.locale}
        min={calendarRange.min}
        max={calendarRange.max}
        description="Pick a date between 7 September and 30 October 2026."
        onValueChange={setValue}
      />
      <output aria-live="polite">Selected date: {value()}</output>
    </div>
  )
}

function DateInputDemo() {
  const [value, setValue] = createSignal(calendarRange.defaultValue)
  const [submitted, setSubmitted] = createSignal('Not submitted yet')

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <form
        style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem', 'max-inline-size': '22rem' }}
        onSubmit={event => {
          event.preventDefault()
          const formData = new FormData(event.currentTarget)
          const entry = formData.get('courseDate')
          setSubmitted(`Submitted: ${typeof entry === 'string' && entry ? entry : '(empty)'}`)
        }}
        onReset={() => {
          setValue(calendarRange.defaultValue)
          setSubmitted(`Reset to ${calendarRange.defaultValue}`)
        }}
      >
        <DateInput
          name="courseDate"
          label="Solid enrollment date"
          value={value()}
          locale={calendarRange.locale}
          min={calendarRange.min}
          max={calendarRange.max}
          description="Choose a date between 2026-09-07 and 2026-10-30."
          onValueChange={setValue}
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit">Submit date</button>
          <button type="reset">Reset date</button>
        </div>
      </form>
      <output aria-live="polite">Value: {value() || '(empty)'}; {submitted()}</output>
    </div>
  )
}

function MultiAutocompleteDemo() {
  const [selected, setSelected] = createSignal<string[]>([cities[0]!.value])

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem', 'max-inline-size': '24rem' }}>
      <MultiAutocomplete
        label="Solid campus cities"
        placeholder="Filter cities"
        items={cities}
        value={selected()}
        clearable
        onSelectionChange={setSelected}
      />
      <output aria-live="polite">Selected cities: {selected().join(', ') || 'none'}</output>
    </div>
  )
}

function CheckboxGroupDemo() {
  const [submitted, setSubmitted] = createSignal('Not submitted yet')

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <form
        style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}
        onSubmit={event => {
          event.preventDefault()
          const values = new FormData(event.currentTarget).getAll('courses').map(String)
          setSubmitted(`Submitted: ${values.join(', ') || 'none'}`)
        }}
        onReset={() => setSubmitted('Form reset')}
      >
        <CheckboxGroup
          name="courses"
          label="Solid required courses"
          description="Select at least one course."
          defaultValue={[courses[0]!]}
          required
        >
          <For each={courses}>{course => <Checkbox value={course}>{course}</Checkbox>}</For>
        </CheckboxGroup>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit">Submit courses</button>
          <button type="reset">Reset courses</button>
        </div>
      </form>
      <output aria-live="polite">{submitted()}</output>
    </div>
  )
}

function PaginationDemo() {
  const [page, setPage] = createSignal(1)

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid pagination</p>
      <Pagination
        total={12}
        page={page()}
        showControls
        label="Solid pages"
        onPageChange={setPage}
      />
      <output aria-live="polite">Page {page()} of 12</output>
    </div>
  )
}

function HooksDemo() {
  const [lastEvent, setLastEvent] = createSignal('Ready')
  const disclosure = useDisclosure({
    onOpenChange: open => setLastEvent(open ? 'Panel opened' : 'Panel closed'),
  })
  let toggleEl: HTMLButtonElement | undefined
  let panelEl: HTMLDivElement | undefined
  useHotkey('mod+shift+e', () => {
    disclosure.toggle()
    setLastEvent('Toggled via Mod+Shift+E')
  })
  useInteractOutside(() => [panelEl, toggleEl], () => {
    disclosure.close()
    setLastEvent('Closed via outside press')
  }, { disabled: () => !disclosure.isOpen() })

  const copy = useCopy(() => inviteCode, {
    onCopy: text => setLastEvent(`Copied ${text}`),
    onCopyError: () => setLastEvent('Clipboard unavailable'),
  })

  const [query, setQuery] = createSignal('')
  const debouncedQuery = useDebouncedValue(query, 200)

  const [wideBox, setWideBox] = createSignal(false)
  const [measuredEl, setMeasuredEl] = createSignal<HTMLDivElement | undefined>(undefined)
  const size = useElementSize(measuredEl)

  const { announce } = useAnnouncer()
  const [announceCount, setAnnounceCount] = createSignal(0)

  const isWide = useMediaQuery('(min-width: 48rem)')
  const reducedMotion = useReducedMotion()

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.75rem', 'max-inline-size': '30rem' }}>
      <p style={{ margin: 0, 'font-weight': 600 }}>Solid hooks panel</p>

      <div style={{ display: 'flex', gap: '0.5rem', 'flex-wrap': 'wrap', 'align-items': 'center' }}>
        <button
          ref={node => { toggleEl = node }}
          type="button"
          aria-expanded={disclosure.isOpen() ? 'true' : 'false'}
          onClick={disclosure.toggle}
        >
          {disclosure.isOpen() ? 'Close panel' : 'Open panel'} (Mod+Shift+E)
        </button>
        <button type="button" onClick={copy.copy}>
          Copy {inviteCode} ({copy.state()})
        </button>
        <button
          type="button"
          onClick={() => {
            const next = announceCount() + 1
            setAnnounceCount(next)
            announce(`Solid announcement ${next}`, 'polite')
            setLastEvent(`Announced #${next}`)
          }}
        >
          Announce status
        </button>
      </div>

      <div ref={node => { panelEl = node }} hidden={!disclosure.isOpen()} style={frameStyle}>
        Disclosure panel open. Click outside or press Mod+Shift+E to close.
      </div>

      <label style={{ display: 'flex', 'flex-direction': 'column', gap: '0.25rem' }}>
        <span>Solid debounced filter</span>
        <input
          type="text"
          value={query()}
          placeholder="Type to debounce"
          onInput={event => setQuery(event.currentTarget.value)}
        />
      </label>

      <div style={{ display: 'flex', 'flex-direction': 'column', gap: '0.5rem' }}>
        <div>
          <button type="button" onClick={() => setWideBox(v => !v)}>
            Resize box ({wideBox() ? '280px' : '180px'})
          </button>
        </div>
        <div
          ref={setMeasuredEl}
          style={{
            ...tileStyle,
            'inline-size': wideBox() ? '280px' : '180px',
            'max-inline-size': '100%',
            resize: 'horizontal',
            overflow: 'auto',
          }}
        >
          Measured: {Math.round(size().width)} × {Math.round(size().height)} px
        </div>
      </div>

      <div style={{ 'font-size': '0.875rem' }}>
        Debounced: {debouncedQuery() || '—'} | Wide (&ge;48rem): {isWide() ? 'yes' : 'no'} | Reduced motion: {reducedMotion() ? 'yes' : 'no'}
      </div>

      <output aria-live="polite">{lastEvent()}</output>
    </div>
  )
}

function Example(props: { kind: CatalogKind }) {
  return (
    <Switch>
      <Match when={props.kind === 'stack'}><StackDemo /></Match>
      <Match when={props.kind === 'grid'}><GridDemo /></Match>
      <Match when={props.kind === 'container'}><ContainerDemo /></Match>
      <Match when={props.kind === 'aspect-ratio'}><AspectRatioDemo /></Match>
      <Match when={props.kind === 'timeline'}><TimelineDemo /></Match>
      <Match when={props.kind === 'key-value'}><KeyValueDemo /></Match>
      <Match when={props.kind === 'banner'}><BannerDemo /></Match>
      <Match when={props.kind === 'floating-action'}><FloatingActionDemo /></Match>
      <Match when={props.kind === 'sidebar-nav'}><SidebarNavDemo /></Match>
      <Match when={props.kind === 'calendar'}><CalendarDemo /></Match>
      <Match when={props.kind === 'date-input'}><DateInputDemo /></Match>
      <Match when={props.kind === 'multi-autocomplete'}><MultiAutocompleteDemo /></Match>
      <Match when={props.kind === 'checkbox-group'}><CheckboxGroupDemo /></Match>
      <Match when={props.kind === 'pagination'}><PaginationDemo /></Match>
      <Match when={props.kind === 'hooks'}><HooksDemo /></Match>
    </Switch>
  )
}

export function mount(container: HTMLElement, kind: CatalogKind) {
  return render(() => <Example kind={kind} />, container)
}
