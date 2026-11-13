import { createApp, h, nextTick, shallowReactive } from 'vue'
import { applicationComponentsContract } from '../../core/test-support/application-components-contract.js'
import type { ApplicationOptions } from '../../core/test-support/application-components-contract.js'
import { EmptyState } from '../src/empty-state.js'
import { Stat } from '../src/stat.js'
import { NavLink } from '../src/nav-link.js'
import { CopyButton } from '../src/copy-button.js'
import { SearchInput } from '../src/search-input.js'
import { Stepper, StepperItem } from '../src/stepper.js'

applicationComponentsContract('Vue', async (initial) => {
  const container = document.createElement('div')
  document.body.append(container)
  const options = shallowReactive<ApplicationOptions>({ ...initial })
  const app = createApp({
    render: () =>
      h('form', [
        h(EmptyState, { title: 'No courses', description: 'Create a course' }),
        h(Stat, {
          label: 'Courses',
          value: '42',
          trend: '5%',
          direction: 'up',
        }),
        h(
          NavLink,
          { href: '/courses', active: true, disabled: options.disabledLink },
          () => 'Courses',
        ),
        h(CopyButton, { text: 'course', ...options.copy }),
        h(SearchInput, { label: 'Search', name: 'query', ...options.search }),
        h(Stepper, options.stepper ?? {}, () => [
          h(StepperItem, { value: 'details', title: 'Details' }),
          h(StepperItem, {
            value: 'blocked',
            title: 'Blocked',
            disabled: true,
          }),
          h(StepperItem, { value: 'review', title: 'Review' }),
        ]),
      ]),
  })
  app.mount(container)
  const flush = async () => {
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }
  await flush()
  return {
    container,
    flush,
    update: async (next) => {
      Object.assign(options, next)
      await flush()
    },
    destroy: () => app.unmount(),
  }
})
