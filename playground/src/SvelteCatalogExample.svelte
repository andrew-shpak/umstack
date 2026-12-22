<script lang="ts">
  import { AspectRatio, Container, Grid, Stack } from '@umstack/svelte/layout'
  import { Timeline, TimelineItem } from '@umstack/svelte/timeline'
  import { KeyValue, KeyValueItem } from '@umstack/svelte/key-value'
  import { Banner } from '@umstack/svelte/banner'
  import { FloatingAction } from '@umstack/svelte/floating-action'
  import { SidebarNav, SidebarNavGroup } from '@umstack/svelte/sidebar-nav'
  import { NavLink } from '@umstack/svelte/nav-link'
  import { Calendar } from '@umstack/svelte/calendar'
  import { DateInput } from '@umstack/svelte/date-input'
  import { MultiAutocomplete } from '@umstack/svelte/multi-autocomplete'
  import { CheckboxGroup } from '@umstack/svelte/checkbox-group'
  import { Checkbox } from '@umstack/svelte/checkbox'
  import { Pagination } from '@umstack/svelte/pagination'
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
  } from '@umstack/svelte/hooks'
  import {
    calendarRange,
    cities,
    courseDetails,
    courses,
    inviteCode,
    milestones,
    type CatalogKind,
  } from './catalog-example-data'

  let { kind }: { kind: CatalogKind } = $props()

  const tileStyle = 'padding:0.5rem 0.75rem;border:1px solid var(--um-default-200,#e4e4e7);border-radius:var(--um-radius-medium,8px)'
  const frameStyle = 'border:1px dashed var(--um-default-300,#d4d4d8);border-radius:var(--um-radius-medium,8px);padding:0.75rem'
  const fabStageStyle = 'position:relative;contain:layout;transform:translateZ(0);min-block-size:9.5rem;inline-size:100%;max-inline-size:24rem;border:1px dashed var(--um-default-300,#d4d4d8);border-radius:var(--um-radius-large,12px);padding:1rem;overflow:hidden'

  const aspectFrames = [
    { label: 'Svelte 16 / 9 thumbnail', ratio: '16 / 9', alt: 'Course catalog preview in 16 by 9 aspect ratio' },
    { label: 'Svelte 4 / 3 slide', ratio: '4 / 3', alt: 'Lecture slide preview in 4 by 3 aspect ratio' },
    { label: 'Svelte 1 / 1 square', ratio: 1, alt: 'Instructor portrait in square aspect ratio' },
  ]

  let result = $state('')
  let bannerDismissed = $state(false)
  let bannerKey = $state(0)
  let fabCount = $state(0)
  let activeNav = $state('Courses')
  let calendarValue = $state(calendarRange.defaultValue)
  let dateInputValue = $state(calendarRange.defaultValue)
  let selectedCities = $state<string[]>(['kyiv'])
  let page = $state(1)

  let hookStatus = $state('Ready')
  let hookQuery = $state('')
  let wideBox = $state(false)
  let triggerEl: HTMLButtonElement | undefined = $state()
  let panelEl: HTMLDivElement | undefined = $state()

  const disclosure = useDisclosure({
    onOpenChange: (open) => {
      hookStatus = open ? 'Quick panel opened' : 'Quick panel closed'
    },
  })
  useHotkey(
    'mod+shift+e',
    () => {
      disclosure.toggle()
      hookStatus = $disclosure ? 'Opened via Mod+Shift+E' : 'Closed via Mod+Shift+E'
    },
    () => ({ disabled: kind !== 'hooks' }),
  )
  useInteractOutside(
    () => [panelEl, triggerEl],
    () => {
      disclosure.close()
      hookStatus = 'Closed on outside press'
    },
    () => ({ disabled: kind !== 'hooks' || !$disclosure }),
  )
  const clipboard = useCopy(
    () => inviteCode,
    () => ({
      disabled: kind !== 'hooks',
      onCopy: (text) => { hookStatus = `Copied ${text}` },
      onCopyError: () => { hookStatus = 'Clipboard unavailable' },
    }),
  )
  const debouncedQuery = useDebouncedValue(() => hookQuery, 200)
  const boxSize = useElementSize()
  const announcer = useAnnouncer()
  const isWide = useMediaQuery('(min-width: 48rem)')
  const reducedMotion = useReducedMotion()

  function selectSection(name: string) {
    return (event: MouseEvent) => {
      event.preventDefault()
      activeNav = name
      result = `Active section: ${name}`
    }
  }
</script>

{#if kind === 'stack'}
  <div style="display:grid;gap:1rem">
    <section>
      <p>Svelte vertical stack</p>
      <Stack gap={12}>
        {#each courses as course (course)}
          <div style={tileStyle}>{course}</div>
        {/each}
      </Stack>
    </section>
    <section>
      <p>Svelte horizontal wrapped stack</p>
      <Stack direction="horizontal" gap={8} align="center" justify="between" wrap>
        {#each courses as course (course)}
          <div style={tileStyle}>{course}</div>
        {/each}
      </Stack>
    </section>
    <output aria-live="polite">Showing {courses.length} courses in 2 stack layouts</output>
  </div>
{:else if kind === 'grid'}
  <div style="display:grid;gap:1rem">
    <section>
      <p>Svelte fixed 2-column grid</p>
      <Grid columns={2} gap={12}>
        {#each courses as course (course)}
          <div style={tileStyle}>{course}</div>
        {/each}
      </Grid>
    </section>
    <section>
      <p>Svelte auto-fit grid (min 150px)</p>
      <Grid minItemWidth={150} gap={12}>
        {#each courses as course (course)}
          <div style={tileStyle}>{course}</div>
        {/each}
      </Grid>
    </section>
    <output aria-live="polite">Showing {courses.length} courses in fixed and auto-fit grids</output>
  </div>
{:else if kind === 'container'}
  <div style="display:grid;gap:1rem">
    <section style={frameStyle}>
      <p>Svelte small container</p>
      <Container size="sm">
        <div style={tileStyle}>{courses.join(' · ')}</div>
      </Container>
    </section>
    <section style={frameStyle}>
      <p>Svelte medium flush container</p>
      <Container size="md" flush>
        <div style={tileStyle}>{courses[0]} &amp; {courses[1]} (flush inline edges)</div>
      </Container>
    </section>
    <output aria-live="polite">Rendered small and medium flush containers</output>
  </div>
{:else if kind === 'aspect-ratio'}
  <div style="display:grid;gap:0.75rem">
    <Grid minItemWidth={160} gap={12}>
      {#each aspectFrames as frame (frame.label)}
        <figure style="margin:0;display:grid;gap:0.375rem">
          <figcaption>{frame.label}</figcaption>
          <AspectRatio ratio={frame.ratio}>
            <img src="/avatar-demo.svg" alt={frame.alt} />
          </AspectRatio>
        </figure>
      {/each}
    </Grid>
    <output aria-live="polite">Rendered 16/9, 4/3, and 1/1 aspect ratios</output>
  </div>
{:else if kind === 'timeline'}
  <div style="display:grid;gap:0.75rem;max-inline-size:28rem">
    <p>Svelte course milestones</p>
    <Timeline label="Svelte course milestones">
      {#each milestones as item, index (item.title)}
        <TimelineItem title={item.title} time={item.time} color={item.color} current={index === 1}>
          {item.description}
        </TimelineItem>
      {/each}
    </Timeline>
    <output aria-live="polite">Current milestone: {milestones[1].title}</output>
  </div>
{:else if kind === 'key-value'}
  <div style="display:grid;gap:0.75rem;max-inline-size:28rem">
    <p>Svelte course metadata</p>
    <KeyValue divided>
      {#each courseDetails as detail (detail.label)}
        <KeyValueItem label={detail.label}>{detail.value}</KeyValueItem>
      {/each}
    </KeyValue>
    <output aria-live="polite">{courseDetails.length} course details listed</output>
  </div>
{:else if kind === 'banner'}
  <div style="display:grid;gap:0.75rem;max-inline-size:32rem">
    <p>Svelte enrollment banner</p>
    {#key bannerKey}
      <Banner
        label="Svelte enrollment notice"
        color="warning"
        dismissible
        closeLabel="Dismiss Svelte notice"
        onDismiss={() => {
          bannerDismissed = true
          result = 'Banner dismissed'
        }}
      >
        Fall semester enrollment closes Friday.
        {#snippet actions()}
          <button
            type="button"
            onclick={() => {
              result = 'Action clicked: Review schedule'
            }}
          >Review schedule</button>
        {/snippet}
      </Banner>
    {/key}
    {#if bannerDismissed}
      <button
        type="button"
        style="justify-self:start"
        onclick={() => {
          bannerDismissed = false
          bannerKey++
          result = 'Banner restored'
        }}
      >Restore banner</button>
    {/if}
    <output aria-live="polite">{result || 'Banner visible'}</output>
  </div>
{:else if kind === 'floating-action'}
  <div style="display:grid;gap:0.75rem">
    <div style={fabStageStyle}>
      <p style="margin:0">Svelte contained floating action</p>
      <FloatingAction
        label="Add course"
        extended
        placement="bottom-end"
        color="primary"
        onclick={() => {
          fabCount++
          result = `Add course triggered (${fabCount})`
        }}
      >
        {#snippet icon()}+{/snippet}
      </FloatingAction>
    </div>
    <output aria-live="polite">{result || 'Actions triggered: 0'}</output>
  </div>
{:else if kind === 'sidebar-nav'}
  <div style="display:grid;gap:0.75rem;max-inline-size:18rem">
    <div style={frameStyle}>
      <SidebarNav label="Svelte course workspace">
        <SidebarNavGroup title="Curriculum" defaultOpen>
          <NavLink
            href="#/components/sidebar-nav"
            active={activeNav === 'Courses'}
            onClick={selectSection('Courses')}
          >Courses</NavLink>
          <NavLink
            href="#/components/sidebar-nav"
            active={activeNav === 'Syllabus'}
            onClick={selectSection('Syllabus')}
          >Syllabus</NavLink>
        </SidebarNavGroup>
        <SidebarNavGroup title="Administration">
          <NavLink
            href="#/components/sidebar-nav"
            active={activeNav === 'Enrollment'}
            onClick={selectSection('Enrollment')}
          >Enrollment</NavLink>
          <NavLink
            href="#/components/sidebar-nav"
            active={activeNav === 'Archive'}
            onClick={selectSection('Archive')}
          >Archive</NavLink>
        </SidebarNavGroup>
      </SidebarNav>
    </div>
    <output aria-live="polite">{result || `Active section: ${activeNav}`}</output>
  </div>
{:else if kind === 'calendar'}
  <div style="display:grid;gap:0.75rem">
    <Calendar
      label="Svelte course calendar"
      value={calendarValue}
      locale={calendarRange.locale}
      min={calendarRange.min}
      max={calendarRange.max}
      description="Select a date between Sep 7 and Oct 30, 2026."
      onValueChange={(next) => {
        calendarValue = next
        result = `Selected date: ${next}`
      }}
    />
    <output aria-live="polite">{result || `Selected date: ${calendarValue}`}</output>
  </div>
{:else if kind === 'date-input'}
  <div style="display:grid;gap:0.75rem;max-inline-size:22rem">
    <form
      style="display:grid;gap:0.75rem"
      onsubmit={(event) => {
        event.preventDefault()
        const submitted = new FormData(event.currentTarget).get('courseDate')
        result = `Submitted FormData: ${String(submitted || 'empty')}`
      }}
      onreset={() => {
        dateInputValue = calendarRange.defaultValue
        result = `Reset date: ${calendarRange.defaultValue}`
      }}
    >
      <DateInput
        name="courseDate"
        label="Svelte start date"
        value={dateInputValue}
        locale={calendarRange.locale}
        min={calendarRange.min}
        max={calendarRange.max}
        clearable
        description="Choose a date between Sep 7 and Oct 30, 2026."
        onValueChange={(next) => {
          dateInputValue = next
          result = `Value: ${next || 'empty'}`
        }}
      />
      <div style="display:flex;gap:0.5rem">
        <button type="submit">Submit date</button>
        <button type="reset">Reset date</button>
      </div>
    </form>
    <output aria-live="polite">{result || `Value: ${dateInputValue}`}</output>
  </div>
{:else if kind === 'multi-autocomplete'}
  <div style="display:grid;gap:0.75rem;max-inline-size:22rem">
    <MultiAutocomplete
      items={cities}
      value={selectedCities}
      label="Svelte study cities"
      placeholder="Filter cities"
      description="Choose one or more campuses."
      clearable
      onSelectionChange={(keys) => {
        selectedCities = keys
        result = `Selected: ${keys.join(', ') || 'none'}`
      }}
    />
    <output aria-live="polite">{result || `Selected: ${selectedCities.join(', ')}`}</output>
  </div>
{:else if kind === 'checkbox-group'}
  <div style="display:grid;gap:0.75rem">
    <form
      style="display:grid;gap:0.75rem"
      onsubmit={(event) => {
        event.preventDefault()
        const values = new FormData(event.currentTarget).getAll('cities')
        result = `Submitted: ${values.join(', ') || 'none'}`
      }}
      onreset={() => {
        result = 'Form reset'
      }}
    >
      <CheckboxGroup
        name="cities"
        label="Svelte required cities"
        defaultValue={['kyiv']}
        required
        description="Select at least one city."
      >
        {#each cities as city (city.value)}
          <Checkbox value={city.value}>{city.label}</Checkbox>
        {/each}
      </CheckboxGroup>
      <div style="display:flex;gap:0.5rem">
        <button type="submit">Submit cities</button>
        <button type="reset">Reset cities</button>
      </div>
    </form>
    <output aria-live="polite">{result || 'Not submitted yet'}</output>
  </div>
{:else if kind === 'pagination'}
  <div style="display:grid;gap:0.75rem">
    <Pagination
      label="Svelte pages"
      total={12}
      {page}
      showControls
      onPageChange={(next) => {
        page = next
        result = `Page ${next} of 12`
      }}
    />
    <output aria-live="polite">{result || `Page ${page} of 12`}</output>
  </div>
{:else if kind === 'hooks'}
  <div style="display:grid;gap:0.75rem;max-inline-size:32rem">
    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center">
      <button
        bind:this={triggerEl}
        type="button"
        aria-expanded={$disclosure}
        onclick={disclosure.toggle}
      >{$disclosure ? 'Close Svelte panel' : 'Open Svelte panel (Mod+Shift+E)'}</button>
      <button type="button" onclick={clipboard.copy}>Copy {inviteCode} ({$clipboard})</button>
      <button
        type="button"
        onclick={() => {
          announcer.announce('Svelte course changes saved', 'polite')
          hookStatus = 'Announced: Svelte course changes saved'
        }}
      >Announce status</button>
    </div>
    <div
      bind:this={panelEl}
      hidden={!$disclosure}
      style={`${frameStyle};background:var(--um-content1,#fff)`}
    >
      Quick panel: press outside or Mod+Shift+E to close.
    </div>
    <label style="display:grid;gap:0.25rem">
      Svelte filter query (200 ms debounce)
      <input type="text" bind:value={hookQuery} placeholder="Type to debounce" />
    </label>
    <div style="font-size:0.875rem">
      Immediate: {hookQuery || '—'} · Debounced: {$debouncedQuery || '—'}
    </div>
    <div style="display:grid;gap:0.5rem">
      <button
        type="button"
        style="justify-self:start"
        onclick={() => {
          wideBox = !wideBox
          hookStatus = `Resized measured box to ${wideBox ? '280px' : '180px'}`
        }}
      >{wideBox ? 'Shrink measured box' : 'Expand measured box'}</button>
      <div
        {@attach boxSize.attach}
        style={`${frameStyle};inline-size:${wideBox ? '280px' : '180px'}`}
      >
        Box size: {Math.round($boxSize.width)} × {Math.round($boxSize.height)} px
      </div>
    </div>
    <div style="font-size:0.875rem">
      Viewport &gt;= 48rem: {$isWide ? 'yes' : 'no'} · Motion: {$reducedMotion ? 'reduced' : 'standard'}
    </div>
    <output aria-live="polite">{hookStatus}</output>
  </div>
{/if}
