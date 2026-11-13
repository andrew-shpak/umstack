import { createApp, h, ref } from 'vue'
import { EmptyState } from '@umstack/vue/empty-state'
import { Stat } from '@umstack/vue/stat'
import { NavLink } from '@umstack/vue/nav-link'
import { CopyButton } from '@umstack/vue/copy-button'
import { SearchInput } from '@umstack/vue/search-input'
import { Stepper, StepperItem } from '@umstack/vue/stepper'
export function mount(container: HTMLElement, kind: string) {
  const result = ref('')
  const app = createApp({
    render: () =>
      h('div', [
        kind === 'empty-state'
          ? h(
              EmptyState,
              {
                title: 'No matching courses',
                description: 'Adjust the search or create your first course.',
              },
              {
                action: () =>
                  h(
                    'button',
                    {
                      type: 'button',
                      onClick: () => (result.value = 'Course created'),
                    },
                    'Create course',
                  ),
              },
            )
          : null,
        kind === 'stat'
          ? h(Stat, {
              label: 'Active courses',
              value: '42',
              trend: '5 this semester',
              direction: 'up',
              tone: 'success',
            })
          : null,
        kind === 'nav-link'
          ? h('nav', { 'aria-label': 'Course navigation' }, [
              h(
                NavLink,
                { href: '#/components/nav-link', active: true },
                () => 'Courses',
              ),
              h(NavLink, { disabled: true }, () => 'Archived courses'),
            ])
          : null,
        kind === 'copy-button'
          ? h(CopyButton, {
              text: 'https://umsystem.example/courses',
              label: 'Copy course link',
              onCopy: () => (result.value = 'Link copied'),
              onCopyError: () => (result.value = 'Clipboard unavailable'),
            })
          : null,
        kind === 'search-input'
          ? h('form', { onSubmit: (event: Event) => event.preventDefault() }, [
              h(SearchInput, {
                label: 'Search courses',
                name: 'query',
                placeholder: 'Type a course name',
                onSearch: (value: string) =>
                  (result.value = `Searching for: ${value}`),
              }),
              h('button', { type: 'reset' }, 'Reset search'),
            ])
          : null,
        kind === 'stepper'
          ? h(
              Stepper,
              {
                label: 'Course setup',
                onActiveStepChange: (value: string) =>
                  (result.value = `Current step: ${value}`),
              },
              () => [
                h(StepperItem, {
                  value: 'details',
                  title: 'Details',
                  description: 'Name the course',
                }),
                h(StepperItem, { value: 'students', title: 'Students' }),
                h(StepperItem, { value: 'review', title: 'Review' }),
              ],
            )
          : null,
        h('output', { 'aria-live': 'polite' }, result.value),
      ]),
  })
  app.mount(container)
  return () => app.unmount()
}
