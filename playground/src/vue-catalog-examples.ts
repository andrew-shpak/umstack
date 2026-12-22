import { createApp, defineComponent, h, ref } from 'vue'
import { AspectRatio, Container, Grid, Stack } from '@umstack/vue/layout'
import { Timeline, TimelineItem } from '@umstack/vue/timeline'
import { KeyValue, KeyValueItem } from '@umstack/vue/key-value'
import { Banner } from '@umstack/vue/banner'
import { FloatingAction } from '@umstack/vue/floating-action'
import { SidebarNav, SidebarNavGroup } from '@umstack/vue/sidebar-nav'
import { NavLink } from '@umstack/vue/nav-link'
import { Calendar } from '@umstack/vue/calendar'
import { DateInput } from '@umstack/vue/date-input'
import { MultiAutocomplete } from '@umstack/vue/multi-autocomplete'
import { CheckboxGroup } from '@umstack/vue/checkbox-group'
import { Checkbox } from '@umstack/vue/checkbox'
import { Pagination } from '@umstack/vue/pagination'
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
} from '@umstack/vue/hooks'
import {
  calendarRange,
  cities,
  courseDetails,
  courses,
  inviteCode,
  milestones,
  type CatalogKind,
} from './catalog-example-data'

const tileStyle = 'padding:0.5rem 0.75rem;border:1px solid var(--um-default-200,#e4e4e7);border-radius:var(--um-radius-medium,8px)'
const frameStyle = 'border:1px dashed var(--um-default-300,#d4d4d8);border-radius:var(--um-radius-medium,8px);padding:0.75rem'
const fabStageStyle = 'position:relative;contain:layout;transform:translateZ(0);min-block-size:9.5rem;inline-size:100%;max-inline-size:24rem;border:1px dashed var(--um-default-300,#d4d4d8);border-radius:var(--um-radius-large,12px);padding:1rem;overflow:hidden'

const VueHooksDemo = defineComponent({
  setup() {
    const status = ref('Ready')
    const query = ref('')
    const wideBox = ref(false)
    const triggerRef = ref<HTMLButtonElement | null>(null)
    const panelRef = ref<HTMLDivElement | null>(null)
    const boxRef = ref<HTMLDivElement | null>(null)

    const { isOpen, toggle, close } = useDisclosure({
      onOpenChange: (open) => {
        status.value = open ? 'Quick panel opened' : 'Quick panel closed'
      },
    })
    useHotkey('mod+shift+e', () => {
      toggle()
      status.value = isOpen.value ? 'Opened via Mod+Shift+E' : 'Closed via Mod+Shift+E'
    })
    useInteractOutside(
      [panelRef, triggerRef],
      () => {
        close()
        status.value = 'Closed on outside press'
      },
      { disabled: () => !isOpen.value },
    )

    const { state: copyState, copy } = useCopy(() => inviteCode, {
      onCopy: (text) => { status.value = `Copied ${text}` },
      onCopyError: () => { status.value = 'Clipboard unavailable' },
    })
    const debouncedQuery = useDebouncedValue(query, 200)
    const { width, height } = useElementSize(boxRef)
    const { announce } = useAnnouncer()
    const isWide = useMediaQuery('(min-width: 48rem)')
    const reducedMotion = useReducedMotion()

    return () =>
      h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:32rem' }, [
        h('div', { style: 'display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center' }, [
          h(
            'button',
            {
              ref: triggerRef,
              type: 'button',
              'aria-expanded': isOpen.value,
              onClick: toggle,
            },
            isOpen.value ? 'Close Vue panel' : 'Open Vue panel (Mod+Shift+E)',
          ),
          h(
            'button',
            { type: 'button', onClick: copy },
            `Copy ${inviteCode} (${copyState.value})`,
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                announce('Vue course changes saved', 'polite')
                status.value = 'Announced: Vue course changes saved'
              },
            },
            'Announce status',
          ),
        ]),
        h(
          'div',
          {
            ref: panelRef,
            hidden: !isOpen.value,
            style: `${frameStyle};background:var(--um-content1,#fff)`,
          },
          'Quick panel: press outside or Mod+Shift+E to close.',
        ),
        h('label', { style: 'display:grid;gap:0.25rem' }, [
          'Vue filter query (200 ms debounce)',
          h('input', {
            type: 'text',
            value: query.value,
            placeholder: 'Type to debounce',
            onInput: (event: Event) => {
              query.value = (event.target as HTMLInputElement).value
            },
          }),
        ]),
        h('div', { style: 'font-size:0.875rem' }, `Immediate: ${query.value || '—'} · Debounced: ${debouncedQuery.value || '—'}`),
        h('div', { style: 'display:grid;gap:0.5rem' }, [
          h(
            'button',
            {
              type: 'button',
              style: 'justify-self:start',
              onClick: () => {
                wideBox.value = !wideBox.value
                status.value = `Resized measured box to ${wideBox.value ? '280px' : '180px'}`
              },
            },
            wideBox.value ? 'Shrink measured box' : 'Expand measured box',
          ),
          h(
            'div',
            {
              ref: boxRef,
              style: `${frameStyle};inline-size:${wideBox.value ? '280px' : '180px'}`,
            },
            `Box size: ${Math.round(width.value)} × ${Math.round(height.value)} px`,
          ),
        ]),
        h(
          'div',
          { style: 'font-size:0.875rem' },
          `Viewport >= 48rem: ${isWide.value ? 'yes' : 'no'} · Motion: ${reducedMotion.value ? 'reduced' : 'standard'}`,
        ),
        h('output', { 'aria-live': 'polite' }, status.value),
      ])
  },
})

export function mount(container: HTMLElement, kind: CatalogKind): () => void {
  const result = ref('')
  const bannerDismissed = ref(false)
  const bannerKey = ref(0)
  const fabCount = ref(0)
  const activeNav = ref('Courses')
  const calendarValue = ref(calendarRange.defaultValue)
  const dateInputValue = ref(calendarRange.defaultValue)
  const selectedCities = ref<string[]>(['kyiv'])
  const page = ref(1)

  const app = createApp({
    render: () => {
      if (kind === 'hooks') return h(VueHooksDemo)

      if (kind === 'stack') {
        return h('div', { style: 'display:grid;gap:1rem' }, [
          h('section', [
            h('p', 'Vue vertical stack'),
            h(
              Stack,
              { gap: 12 },
              () => courses.map((course) => h('div', { key: course, style: tileStyle }, course)),
            ),
          ]),
          h('section', [
            h('p', 'Vue horizontal wrapped stack'),
            h(
              Stack,
              { direction: 'horizontal', gap: 8, align: 'center', justify: 'between', wrap: true },
              () => courses.map((course) => h('div', { key: course, style: tileStyle }, course)),
            ),
          ]),
          h('output', { 'aria-live': 'polite' }, `Showing ${courses.length} courses in 2 stack layouts`),
        ])
      }

      if (kind === 'grid') {
        return h('div', { style: 'display:grid;gap:1rem' }, [
          h('section', [
            h('p', 'Vue fixed 2-column grid'),
            h(
              Grid,
              { columns: 2, gap: 12 },
              () => courses.map((course) => h('div', { key: course, style: tileStyle }, course)),
            ),
          ]),
          h('section', [
            h('p', 'Vue auto-fit grid (min 150px)'),
            h(
              Grid,
              { minItemWidth: 150, gap: 12 },
              () => courses.map((course) => h('div', { key: course, style: tileStyle }, course)),
            ),
          ]),
          h('output', { 'aria-live': 'polite' }, `Showing ${courses.length} courses in fixed and auto-fit grids`),
        ])
      }

      if (kind === 'container') {
        return h('div', { style: 'display:grid;gap:1rem' }, [
          h('section', { style: frameStyle }, [
            h('p', 'Vue small container'),
            h(Container, { size: 'sm' }, () => h('div', { style: tileStyle }, courses.join(' · '))),
          ]),
          h('section', { style: frameStyle }, [
            h('p', 'Vue medium flush container'),
            h(Container, { size: 'md', flush: true }, () =>
              h('div', { style: tileStyle }, `${courses[0]} & ${courses[1]} (flush inline edges)`),
            ),
          ]),
          h('output', { 'aria-live': 'polite' }, 'Rendered small and medium flush containers'),
        ])
      }

      if (kind === 'aspect-ratio') {
        const frames = [
          { label: 'Vue 16 / 9 thumbnail', ratio: '16 / 9', alt: 'Course catalog preview in 16 by 9 aspect ratio' },
          { label: 'Vue 4 / 3 slide', ratio: '4 / 3', alt: 'Lecture slide preview in 4 by 3 aspect ratio' },
          { label: 'Vue 1 / 1 square', ratio: 1, alt: 'Instructor portrait in square aspect ratio' },
        ]
        return h('div', { style: 'display:grid;gap:0.75rem' }, [
          h(
            Grid,
            { minItemWidth: 160, gap: 12 },
            () =>
              frames.map((frame) =>
                h('figure', { key: frame.label, style: 'margin:0;display:grid;gap:0.375rem' }, [
                  h('figcaption', frame.label),
                  h(AspectRatio, { ratio: frame.ratio }, () =>
                    h('img', { src: '/avatar-demo.svg', alt: frame.alt }),
                  ),
                ]),
              ),
          ),
          h('output', { 'aria-live': 'polite' }, 'Rendered 16/9, 4/3, and 1/1 aspect ratios'),
        ])
      }

      if (kind === 'timeline') {
        return h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:28rem' }, [
          h('p', 'Vue course milestones'),
          h(Timeline, { label: 'Vue course milestones' }, () =>
            milestones.map((item, index) =>
              h(
                TimelineItem,
                {
                  key: item.title,
                  title: item.title,
                  time: item.time,
                  color: item.color,
                  current: index === 1,
                },
                () => item.description,
              ),
            ),
          ),
          h('output', { 'aria-live': 'polite' }, `Current milestone: ${milestones[1].title}`),
        ])
      }

      if (kind === 'key-value') {
        return h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:28rem' }, [
          h('p', 'Vue course metadata'),
          h(KeyValue, { divided: true }, () =>
            courseDetails.map((detail) =>
              h(KeyValueItem, { key: detail.label, label: detail.label }, () => detail.value),
            ),
          ),
          h('output', { 'aria-live': 'polite' }, `${courseDetails.length} course details listed`),
        ])
      }

      if (kind === 'banner') {
        return h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:32rem' }, [
          h('p', 'Vue enrollment banner'),
          h(
            Banner,
            {
              key: bannerKey.value,
              label: 'Vue enrollment notice',
              color: 'warning',
              dismissible: true,
              closeLabel: 'Dismiss Vue notice',
              onDismiss: () => {
                bannerDismissed.value = true
                result.value = 'Banner dismissed'
              },
            },
            {
              default: () => 'Fall semester enrollment closes Friday.',
              actions: () =>
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => {
                      result.value = 'Action clicked: Review schedule'
                    },
                  },
                  'Review schedule',
                ),
            },
          ),
          bannerDismissed.value
            ? h(
                'button',
                {
                  type: 'button',
                  style: 'justify-self:start',
                  onClick: () => {
                    bannerDismissed.value = false
                    bannerKey.value++
                    result.value = 'Banner restored'
                  },
                },
                'Restore banner',
              )
            : null,
          h('output', { 'aria-live': 'polite' }, result.value || 'Banner visible'),
        ])
      }

      if (kind === 'floating-action') {
        return h('div', { style: 'display:grid;gap:0.75rem' }, [
          h('div', { style: fabStageStyle }, [
            h('p', { style: 'margin:0' }, 'Vue contained floating action'),
            h(
              FloatingAction,
              {
                label: 'Add course',
                extended: true,
                placement: 'bottom-end',
                color: 'primary',
                onClick: () => {
                  fabCount.value++
                  result.value = `Add course triggered (${fabCount.value})`
                },
              },
              { icon: () => '+' },
            ),
          ]),
          h('output', { 'aria-live': 'polite' }, result.value || 'Actions triggered: 0'),
        ])
      }

      if (kind === 'sidebar-nav') {
        const selectSection = (name: string) => (event: MouseEvent) => {
          event.preventDefault()
          activeNav.value = name
          result.value = `Active section: ${name}`
        }
        return h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:18rem' }, [
          h('div', { style: frameStyle }, [
            h(SidebarNav, { label: 'Vue course workspace' }, () => [
              h(SidebarNavGroup, { title: 'Curriculum', defaultOpen: true }, () => [
                h(
                  NavLink,
                  {
                    href: '#/components/sidebar-nav',
                    active: activeNav.value === 'Courses',
                    onClick: selectSection('Courses'),
                  },
                  () => 'Courses',
                ),
                h(
                  NavLink,
                  {
                    href: '#/components/sidebar-nav',
                    active: activeNav.value === 'Syllabus',
                    onClick: selectSection('Syllabus'),
                  },
                  () => 'Syllabus',
                ),
              ]),
              h(SidebarNavGroup, { title: 'Administration' }, () => [
                h(
                  NavLink,
                  {
                    href: '#/components/sidebar-nav',
                    active: activeNav.value === 'Enrollment',
                    onClick: selectSection('Enrollment'),
                  },
                  () => 'Enrollment',
                ),
                h(
                  NavLink,
                  {
                    href: '#/components/sidebar-nav',
                    active: activeNav.value === 'Archive',
                    onClick: selectSection('Archive'),
                  },
                  () => 'Archive',
                ),
              ]),
            ]),
          ]),
          h('output', { 'aria-live': 'polite' }, result.value || `Active section: ${activeNav.value}`),
        ])
      }

      if (kind === 'calendar') {
        return h('div', { style: 'display:grid;gap:0.75rem' }, [
          h(Calendar, {
            label: 'Vue course calendar',
            value: calendarValue.value,
            locale: calendarRange.locale,
            min: calendarRange.min,
            max: calendarRange.max,
            description: 'Select a date between Sep 7 and Oct 30, 2026.',
            onValueChange: (next: string) => {
              calendarValue.value = next
              result.value = `Selected date: ${next}`
            },
          }),
          h('output', { 'aria-live': 'polite' }, result.value || `Selected date: ${calendarValue.value}`),
        ])
      }

      if (kind === 'date-input') {
        return h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:22rem' }, [
          h(
            'form',
            {
              style: 'display:grid;gap:0.75rem',
              onSubmit: (event: SubmitEvent) => {
                event.preventDefault()
                const submitted = new FormData(event.currentTarget as HTMLFormElement).get('courseDate')
                result.value = `Submitted FormData: ${String(submitted || 'empty')}`
              },
              onReset: () => {
                dateInputValue.value = calendarRange.defaultValue
                result.value = `Reset date: ${calendarRange.defaultValue}`
              },
            },
            [
              h(DateInput, {
                name: 'courseDate',
                label: 'Vue start date',
                value: dateInputValue.value,
                locale: calendarRange.locale,
                min: calendarRange.min,
                max: calendarRange.max,
                clearable: true,
                description: 'Choose a date between Sep 7 and Oct 30, 2026.',
                onValueChange: (next: string) => {
                  dateInputValue.value = next
                  result.value = `Value: ${next || 'empty'}`
                },
              }),
              h('div', { style: 'display:flex;gap:0.5rem' }, [
                h('button', { type: 'submit' }, 'Submit date'),
                h('button', { type: 'reset' }, 'Reset date'),
              ]),
            ],
          ),
          h('output', { 'aria-live': 'polite' }, result.value || `Value: ${dateInputValue.value}`),
        ])
      }

      if (kind === 'multi-autocomplete') {
        return h('div', { style: 'display:grid;gap:0.75rem;max-inline-size:22rem' }, [
          h(MultiAutocomplete, {
            items: cities,
            value: selectedCities.value,
            label: 'Vue study cities',
            placeholder: 'Filter cities',
            description: 'Choose one or more campuses.',
            clearable: true,
            onSelectionChange: (keys: string[]) => {
              selectedCities.value = keys
              result.value = `Selected: ${keys.join(', ') || 'none'}`
            },
          }),
          h('output', { 'aria-live': 'polite' }, result.value || `Selected: ${selectedCities.value.join(', ')}`),
        ])
      }

      if (kind === 'checkbox-group') {
        return h('div', { style: 'display:grid;gap:0.75rem' }, [
          h(
            'form',
            {
              style: 'display:grid;gap:0.75rem',
              onSubmit: (event: SubmitEvent) => {
                event.preventDefault()
                const values = new FormData(event.currentTarget as HTMLFormElement).getAll('cities')
                result.value = `Submitted: ${values.join(', ') || 'none'}`
              },
              onReset: () => {
                result.value = 'Form reset'
              },
            },
            [
              h(
                CheckboxGroup,
                {
                  name: 'cities',
                  label: 'Vue required cities',
                  defaultValue: ['kyiv'],
                  required: true,
                  description: 'Select at least one city.',
                },
                () => cities.map((city) => h(Checkbox, { key: city.value, value: city.value }, () => city.label)),
              ),
              h('div', { style: 'display:flex;gap:0.5rem' }, [
                h('button', { type: 'submit' }, 'Submit cities'),
                h('button', { type: 'reset' }, 'Reset cities'),
              ]),
            ],
          ),
          h('output', { 'aria-live': 'polite' }, result.value || 'Not submitted yet'),
        ])
      }

      if (kind === 'pagination') {
        return h('div', { style: 'display:grid;gap:0.75rem' }, [
          h(Pagination, {
            label: 'Vue pages',
            total: 12,
            page: page.value,
            showControls: true,
            onPageChange: (next: number) => {
              page.value = next
              result.value = `Page ${next} of 12`
            },
          }),
          h('output', { 'aria-live': 'polite' }, result.value || `Page ${page.value} of 12`),
        ])
      }

      return h('output', { 'aria-live': 'polite' }, result.value)
    },
  })

  app.mount(container)
  return () => app.unmount()
}
