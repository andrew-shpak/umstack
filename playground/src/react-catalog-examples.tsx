/** @jsxImportSource react */
import { useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { AspectRatio, Container, Grid, Stack } from '@umstack/react/layout'
import { Timeline, TimelineItem } from '@umstack/react/timeline'
import { KeyValue, KeyValueItem } from '@umstack/react/key-value'
import { Banner } from '@umstack/react/banner'
import { FloatingAction } from '@umstack/react/floating-action'
import { SidebarNav, SidebarNavGroup } from '@umstack/react/sidebar-nav'
import { NavLink } from '@umstack/react/nav-link'
import { Calendar } from '@umstack/react/calendar'
import { DateInput } from '@umstack/react/date-input'
import { MultiAutocomplete } from '@umstack/react/multi-autocomplete'
import { CheckboxGroup } from '@umstack/react/checkbox-group'
import { Checkbox } from '@umstack/react/checkbox'
import { Pagination } from '@umstack/react/pagination'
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
} from '@umstack/react/hooks'
import {
  calendarRange,
  cities,
  courseDetails,
  courses,
  inviteCode,
  milestones,
  type CatalogKind,
} from './catalog-example-data'

const tileStyle: CSSProperties = {
  padding: '0.5rem 0.75rem',
  borderRadius: 'var(--um-radius-medium, 8px)',
  border: '1px solid var(--um-default-200, #e4e4e7)',
  background: 'var(--um-content1, #ffffff)',
  fontSize: '0.875rem',
}

const frameStyle: CSSProperties = {
  border: '1px dashed var(--um-default-300, #d4d4d8)',
  borderRadius: 'var(--um-radius-medium, 8px)',
  padding: '0.75rem',
  background: 'var(--um-default-50, transparent)',
}

const fabStageStyle: CSSProperties = {
  position: 'relative',
  contain: 'layout',
  transform: 'translateZ(0)',
  minBlockSize: '10.5rem',
  inlineSize: '100%',
  maxInlineSize: '26rem',
  border: '1px dashed var(--um-default-300, #d4d4d8)',
  borderRadius: 'var(--um-radius-large, 12px)',
  padding: '1rem',
  background: 'var(--um-content1, #ffffff)',
  overflow: 'hidden',
}

function StackDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React vertical stack (gap 8)</p>
      <div style={frameStyle}>
        <Stack gap={8}>
          {courses.map(course => (
            <div key={course} style={tileStyle}>{course}</div>
          ))}
        </Stack>
      </div>
      <p style={{ margin: 0, fontWeight: 600 }}>React horizontal wrap stack (justify between)</p>
      <div style={frameStyle}>
        <Stack direction="horizontal" gap={12} align="center" justify="between" wrap>
          {courses.map(course => (
            <div key={course} style={tileStyle}>{course}</div>
          ))}
        </Stack>
      </div>
      <output aria-live="polite">Showing 2 React stack variants with {courses.length} courses.</output>
    </div>
  )
}

function GridDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React 2-column grid</p>
      <Grid columns={2} gap={12}>
        {courses.map(course => (
          <div key={course} style={tileStyle}>{course}</div>
        ))}
      </Grid>
      <p style={{ margin: 0, fontWeight: 600 }}>React auto-fit grid (minItemWidth 140)</p>
      <Grid minItemWidth={140} gap={8}>
        {courses.map(course => (
          <div key={course} style={tileStyle}>{course}</div>
        ))}
      </Grid>
      <output aria-live="polite">Showing 2 React grid variants with {courses.length} courses.</output>
    </div>
  )
}

function ContainerDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React container variants (sm, md, md flush)</p>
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
      <output aria-live="polite">Showing 3 React container variants.</output>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React aspect ratio variants</p>
      <Grid minItemWidth={140} gap={12}>
        {variants.map(variant => (
          <div key={variant.label} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.8125rem' }}>{variant.label}</span>
            <div style={{ borderRadius: '8px', overflow: 'hidden' }}>
              <AspectRatio ratio={variant.ratio}>
                <img src="/avatar-demo.svg" alt={variant.alt} />
              </AspectRatio>
            </div>
          </div>
        ))}
      </Grid>
      <output aria-live="polite">Showing 3 React aspect ratio frames: 16 / 9, 4 / 3, and 1 / 1.</output>
    </div>
  )
}

function TimelineDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxInlineSize: '32rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React course timeline</p>
      <Timeline label="React course milestones">
        {milestones.map(item => (
          <TimelineItem
            key={item.title}
            title={item.title}
            time={item.time}
            color={item.color}
            current={item.title === 'Approved'}
          >
            {item.description}
          </TimelineItem>
        ))}
      </Timeline>
      <output aria-live="polite">Current milestone: Approved ({milestones.length} steps).</output>
    </div>
  )
}

function KeyValueDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxInlineSize: '28rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React course details</p>
      <KeyValue divided>
        {courseDetails.map(detail => (
          <KeyValueItem key={detail.label} label={detail.label}>
            {detail.value}
          </KeyValueItem>
        ))}
      </KeyValue>
      <output aria-live="polite">Showing {courseDetails.length} divided course details.</output>
    </div>
  )
}

function BannerDemo() {
  const [bannerKey, setBannerKey] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const [status, setStatus] = useState('Banner visible')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React dismissible banner</p>
      <Banner
        key={bannerKey}
        label="React enrollment notice"
        color="warning"
        dismissible
        closeLabel="Dismiss React enrollment notice"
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
      {dismissed && (
        <div>
          <button
            type="button"
            onClick={() => {
              setBannerKey(k => k + 1)
              setDismissed(false)
              setStatus('Banner restored')
            }}
          >
            Restore React banner
          </button>
        </div>
      )}
      <output aria-live="polite">{status}</output>
    </div>
  )
}

function FloatingActionDemo() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React floating action</p>
      <div style={fabStageStyle}>
        <p style={{ margin: 0, fontSize: '0.875rem' }}>
          Contained stage for the extended floating action button.
        </p>
        <FloatingAction
          label="React add course"
          extended
          placement="bottom-end"
          color="primary"
          icon={<span>+</span>}
          onClick={() => setCount(n => n + 1)}
        />
      </div>
      <output aria-live="polite">
        {count === 0 ? 'No action triggered yet.' : `React add course triggered ${count} time(s).`}
      </output>
    </div>
  )
}

function SidebarNavDemo() {
  const [active, setActive] = useState(courses[0]!)
  const [groupOpen, setGroupOpen] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxInlineSize: '18rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React sidebar navigation</p>
      <div style={frameStyle}>
        <SidebarNav label="React course sidebar">
          <SidebarNavGroup title="Core courses" defaultOpen>
            {courses.slice(0, 2).map(course => (
              <NavLink
                key={course}
                href="#/components/sidebar-nav"
                active={active === course}
                onClick={event => {
                  event.preventDefault()
                  setActive(course)
                }}
              >
                {course}
              </NavLink>
            ))}
          </SidebarNavGroup>
          <SidebarNavGroup
            title="Electives"
            open={groupOpen}
            onOpenChange={setGroupOpen}
          >
            {courses.slice(2).map(course => (
              <NavLink
                key={course}
                href="#/components/sidebar-nav"
                active={active === course}
                onClick={event => {
                  event.preventDefault()
                  setActive(course)
                }}
              >
                {course}
              </NavLink>
            ))}
          </SidebarNavGroup>
        </SidebarNav>
      </div>
      <output aria-live="polite">
        Active: {active}; Electives: {groupOpen ? 'open' : 'closed'}
      </output>
    </div>
  )
}

function CalendarDemo() {
  const [value, setValue] = useState(calendarRange.defaultValue)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React calendar</p>
      <Calendar
        label="React course calendar"
        value={value}
        locale={calendarRange.locale}
        min={calendarRange.min}
        max={calendarRange.max}
        description="Pick a date between 7 September and 30 October 2026."
        onValueChange={setValue}
      />
      <output aria-live="polite">Selected date: {value}</output>
    </div>
  )
}

function DateInputDemo() {
  const [value, setValue] = useState(calendarRange.defaultValue)
  const [submitted, setSubmitted] = useState('Not submitted yet')

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxInlineSize: '22rem' }}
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
          label="React enrollment date"
          value={value}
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
      <output aria-live="polite">Value: {value || '(empty)'}; {submitted}</output>
    </div>
  )
}

function MultiAutocompleteDemo() {
  const [selected, setSelected] = useState<string[]>([cities[0]!.value])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxInlineSize: '24rem' }}>
      <MultiAutocomplete
        label="React campus cities"
        placeholder="Filter cities"
        items={cities}
        value={selected}
        clearable
        onSelectionChange={setSelected}
      />
      <output aria-live="polite">Selected cities: {selected.join(', ') || 'none'}</output>
    </div>
  )
}

function CheckboxGroupDemo() {
  const [submitted, setSubmitted] = useState('Not submitted yet')

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
        onSubmit={event => {
          event.preventDefault()
          const values = new FormData(event.currentTarget).getAll('courses').map(String)
          setSubmitted(`Submitted: ${values.join(', ') || 'none'}`)
        }}
        onReset={() => setSubmitted('Form reset')}
      >
        <CheckboxGroup
          name="courses"
          label="React required courses"
          description="Select at least one course."
          defaultValue={[courses[0]!]}
          required
        >
          {courses.map(course => (
            <Checkbox key={course} value={course}>
              {course}
            </Checkbox>
          ))}
        </CheckboxGroup>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit">Submit courses</button>
          <button type="reset">Reset courses</button>
        </div>
      </form>
      <output aria-live="polite">{submitted}</output>
    </div>
  )
}

function PaginationDemo() {
  const [page, setPage] = useState(1)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React pagination</p>
      <Pagination
        total={12}
        page={page}
        showControls
        label="React pages"
        onPageChange={setPage}
      />
      <output aria-live="polite">Page {page} of 12</output>
    </div>
  )
}

function HooksDemo() {
  const [lastEvent, setLastEvent] = useState('Ready')
  const disclosure = useDisclosure({
    onOpenChange: open => setLastEvent(open ? 'Panel opened' : 'Panel closed'),
  })
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useHotkey('mod+shift+e', () => {
    disclosure.toggle()
    setLastEvent('Toggled via Mod+Shift+E')
  })
  useInteractOutside([panelRef, toggleRef], () => {
    disclosure.close()
    setLastEvent('Closed via outside press')
  }, { disabled: !disclosure.isOpen })

  const copy = useCopy(inviteCode, {
    onCopy: text => setLastEvent(`Copied ${text}`),
    onCopyError: () => setLastEvent('Clipboard unavailable'),
  })

  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 200)

  const [wideBox, setWideBox] = useState(false)
  const { ref: measuredRef, width, height } = useElementSize<HTMLDivElement>()

  const { announce } = useAnnouncer()
  const [announceCount, setAnnounceCount] = useState(0)

  const isWide = useMediaQuery('(min-width: 48rem)')
  const reducedMotion = useReducedMotion()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxInlineSize: '30rem' }}>
      <p style={{ margin: 0, fontWeight: 600 }}>React hooks panel</p>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={disclosure.isOpen}
          onClick={disclosure.toggle}
        >
          {disclosure.isOpen ? 'Close panel' : 'Open panel'} (Mod+Shift+E)
        </button>
        <button type="button" onClick={copy.copy}>
          Copy {inviteCode} ({copy.state})
        </button>
        <button
          type="button"
          onClick={() => {
            const next = announceCount + 1
            setAnnounceCount(next)
            announce(`React announcement ${next}`, 'polite')
            setLastEvent(`Announced #${next}`)
          }}
        >
          Announce status
        </button>
      </div>

      <div ref={panelRef} hidden={!disclosure.isOpen} style={frameStyle}>
        Disclosure panel open. Click outside or press Mod+Shift+E to close.
      </div>

      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <span>React debounced filter</span>
        <input
          type="text"
          value={query}
          placeholder="Type to debounce"
          onChange={event => setQuery(event.currentTarget.value)}
        />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div>
          <button type="button" onClick={() => setWideBox(v => !v)}>
            Resize box ({wideBox ? '280px' : '180px'})
          </button>
        </div>
        <div
          ref={measuredRef}
          style={{
            ...tileStyle,
            inlineSize: wideBox ? '280px' : '180px',
            maxInlineSize: '100%',
            resize: 'horizontal',
            overflow: 'auto',
          }}
        >
          Measured: {Math.round(width)} × {Math.round(height)} px
        </div>
      </div>

      <div style={{ fontSize: '0.875rem' }}>
        Debounced: {debouncedQuery || '—'} | Wide (&ge;48rem): {isWide ? 'yes' : 'no'} | Reduced motion: {reducedMotion ? 'yes' : 'no'}
      </div>

      <output aria-live="polite">{lastEvent}</output>
    </div>
  )
}

function Example({ kind }: { kind: CatalogKind }) {
  switch (kind) {
    case 'stack': return <StackDemo />
    case 'grid': return <GridDemo />
    case 'container': return <ContainerDemo />
    case 'aspect-ratio': return <AspectRatioDemo />
    case 'timeline': return <TimelineDemo />
    case 'key-value': return <KeyValueDemo />
    case 'banner': return <BannerDemo />
    case 'floating-action': return <FloatingActionDemo />
    case 'sidebar-nav': return <SidebarNavDemo />
    case 'calendar': return <CalendarDemo />
    case 'date-input': return <DateInputDemo />
    case 'multi-autocomplete': return <MultiAutocompleteDemo />
    case 'checkbox-group': return <CheckboxGroupDemo />
    case 'pagination': return <PaginationDemo />
    case 'hooks': return <HooksDemo />
  }
}

export function mount(container: HTMLElement, kind: CatalogKind) {
  const root = createRoot(container)
  root.render(<Example kind={kind} />)
  return () => root.unmount()
}
