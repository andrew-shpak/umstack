import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { UmEmptyState } from '@umstack/angular/empty-state'
import { UmStat } from '@umstack/angular/stat'
import { UmNavLink } from '@umstack/angular/nav-link'
import { UmCopyButton } from '@umstack/angular/copy-button'
import { UmSearchInput } from '@umstack/angular/search-input'
import { UmStepper, UmStepperItem } from '@umstack/angular/stepper'
export async function mount(container: HTMLElement, kind: string) {
  const app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  })
  const result = document.createElement('output')
  result.setAttribute('aria-live', 'polite')
  const refs: { destroy(): void }[] = []
  const create = <T>(
    component: import('@angular/core').Type<T>,
    props: Record<string, unknown>,
    children?: Node[][],
  ) => {
    const host = document.createElement('div')
    const ref = createComponent(component, {
      environmentInjector: app.injector,
      hostElement: host,
      projectableNodes: children,
    })
    Object.entries(props).forEach(([name, value]) => ref.setInput(name, value))
    app.attachView(ref.hostView)
    refs.push(ref)
    return { ref, host }
  }
  if (kind === 'empty-state') {
    container.append(
      create(UmEmptyState, {
        title: 'No matching courses',
        description: 'Adjust the search or create your first course.',
      }).host,
    )
  }
  if (kind === 'stat')
    container.append(
      create(UmStat, {
        label: 'Active courses',
        value: '42',
        trend: '5 this semester',
        direction: 'up',
        tone: 'success',
      }).host,
    )
  if (kind === 'nav-link') {
    const link = create(
      UmNavLink,
      { href: '#/components/nav-link', active: true },
      [[document.createTextNode('Courses')]],
    )
    container.append(link.host)
  }
  if (kind === 'copy-button') {
    const copy = create(UmCopyButton, {
      text: 'https://umsystem.example/courses',
      label: 'Copy course link',
    })
    copy.ref.instance.copied.subscribe(
      () => (result.textContent = 'Link copied'),
    )
    copy.ref.instance.copyError.subscribe(
      () => (result.textContent = 'Clipboard unavailable'),
    )
    container.append(copy.host)
  }
  if (kind === 'search-input') {
    const form = document.createElement('form')
    form.onsubmit = (event) => event.preventDefault()
    const search = create(UmSearchInput, {
      label: 'Search courses',
      name: 'query',
      placeholder: 'Type a course name',
    })
    search.ref.instance.search.subscribe(
      (value) => (result.textContent = `Searching for: ${value}`),
    )
    const reset = document.createElement('button')
    reset.type = 'reset'
    reset.textContent = 'Reset search'
    form.append(search.host, reset)
    container.append(form)
  }
  if (kind === 'stepper') {
    const items = ['Details', 'Students', 'Review'].map((title) =>
      create(UmStepperItem, { title, value: title.toLowerCase() }),
    )
    const stepper = create(UmStepper, { label: 'Course setup' }, [
      items.map((item) => item.host),
    ])
    stepper.ref.instance.activeStepChange.subscribe(
      (value) => (result.textContent = `Current step: ${value}`),
    )
    container.append(stepper.host)
  }
  container.append(result)
  app.tick()
  return () => {
    refs.reverse().forEach((ref) => ref.destroy())
    app.destroy()
    container.replaceChildren()
  }
}
