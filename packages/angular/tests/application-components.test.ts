import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import type { ComponentRef, Type } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { applicationComponentsContract } from '../../core/test-support/application-components-contract.js'
import { UmCopyButton } from '../dist/copy-button.js'
import { UmSearchInput } from '../dist/search-input.js'
import { UmStepper, UmStepperItem } from '../dist/stepper.js'
import { UmEmptyState } from '../dist/empty-state.js'
import { UmStat } from '../dist/stat.js'
import { UmNavLink } from '../dist/nav-link.js'

applicationComponentsContract('Angular compiled package', async (initial) => {
  const app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  })
  const container = document.createElement('div')
  document.body.append(container)
  const form = document.createElement('form')
  container.append(form)
  let options = initial
  const refs: ComponentRef<unknown>[] = []
  function mount<T>(
    component: Type<T>,
    inputs: Record<string, unknown>,
    projectableNodes?: Node[][],
  ) {
    const host = document.createElement('div')
    const ref = createComponent(component, {
      environmentInjector: app.injector,
      hostElement: host,
      projectableNodes,
    })
    for (const [key, value] of Object.entries(inputs)) ref.setInput(key, value)
    refs.push(ref)
    app.attachView(ref.hostView)
    return { ref, host }
  }
  const empty = mount(UmEmptyState, {
    title: 'No courses',
    description: 'Create a course',
  })
  const stat = mount(UmStat, {
    label: 'Courses',
    value: '42',
    trend: '5%',
    direction: 'up',
  })
  const link = mount(
    UmNavLink,
    { href: '/courses', active: true, disabled: options.disabledLink },
    [[document.createTextNode('Courses')]],
  )
  const copy = mount(UmCopyButton, {
    text: 'course',
    ...Object.fromEntries(
      Object.entries(options.copy ?? {}).filter(
        ([key]) => !key.startsWith('on'),
      ),
    ),
  })
  const search = mount(UmSearchInput, {
    label: 'Search',
    name: 'query',
    ...Object.fromEntries(
      Object.entries(options.search ?? {}).filter(
        ([key]) => !key.startsWith('on'),
      ),
    ),
  })
  const items = [
    mount(UmStepperItem, { value: 'details', title: 'Details' }),
    mount(UmStepperItem, {
      value: 'blocked',
      title: 'Blocked',
      disabled: true,
    }),
    mount(UmStepperItem, { value: 'review', title: 'Review' }),
  ]
  const stepper = mount(
    UmStepper,
    Object.fromEntries(
      Object.entries(options.stepper ?? {}).filter(
        ([key]) => !key.startsWith('on'),
      ),
    ),
    [items.map((item) => item.host)],
  )
  for (const node of [empty, stat, link, copy, search, stepper])
    form.append(node.host)
  search.ref.instance.valueChange.subscribe((value) =>
    options.search?.onValueChange?.(value),
  )
  search.ref.instance.search.subscribe((value) =>
    options.search?.onSearch?.(value),
  )
  search.ref.instance.cleared.subscribe(() => options.search?.onClear?.())
  copy.ref.instance.copied.subscribe((value) => options.copy?.onCopy?.(value))
  copy.ref.instance.copyError.subscribe(({ error, text }) =>
    options.copy?.onCopyError?.(error, text),
  )
  stepper.ref.instance.activeStepChange.subscribe((value) =>
    options.stepper?.onActiveStepChange?.(value),
  )
  const flush = async () => {
    app.tick()
    await Promise.resolve()
    app.tick()
    await Promise.resolve()
    app.tick()
  }
  await flush()
  return {
    container,
    flush,
    update: async (next) => {
      const old = options
      options = { ...old, ...next }
      for (const [key, target] of [
        ['copy', copy.ref],
        ['search', search.ref],
        ['stepper', stepper.ref],
      ] as const) {
        if (!(key in next)) continue
        const previous = old[key] ?? {},
          current = options[key] ?? {}
        for (const name of new Set([
          ...Object.keys(previous),
          ...Object.keys(current),
        ])) {
          if (!name.startsWith('on'))
            target.setInput(name, (current as Record<string, unknown>)[name])
        }
      }
      link.ref.setInput('disabled', options.disabledLink)
      await flush()
    },
    destroy: () => {
      for (const ref of refs.reverse()) ref.destroy()
      app.destroy()
    },
  }
})
