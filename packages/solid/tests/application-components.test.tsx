import { render } from 'solid-js/web'
import { createSignal } from 'solid-js'
import { applicationComponentsContract } from '../../core/test-support/application-components-contract.js'
import type { ApplicationOptions } from '../../core/test-support/application-components-contract.js'
import { EmptyState } from '../src/empty-state.js'
import { Stat } from '../src/stat.js'
import { NavLink } from '../src/nav-link.js'
import { CopyButton } from '../src/copy-button.js'
import { SearchInput } from '../src/search-input.js'
import { Stepper, StepperItem } from '../src/stepper.js'
function Demo(props: { options: ApplicationOptions }) {
  return (
    <form>
      <EmptyState title="No courses" description="Create a course" />
      <Stat label="Courses" value="42" trend="5%" direction="up" />
      <NavLink href="/courses" active disabled={props.options.disabledLink}>
        Courses
      </NavLink>
      <CopyButton text="course" {...props.options.copy} />
      <SearchInput label="Search" name="query" {...props.options.search} />
      <Stepper {...props.options.stepper}>
        <StepperItem value="details" title="Details" />
        <StepperItem value="blocked" title="Blocked" disabled />
        <StepperItem value="review" title="Review" />
      </Stepper>
    </form>
  )
}

applicationComponentsContract('solid', async (initial) => {
  const container = document.createElement('div')
  document.body.append(container)
  const [options, setOptions] = createSignal(initial)
  const destroy = render(() => <Demo options={options()} />, container)
  const flush = async () => {
    await Promise.resolve()
    await Promise.resolve()
  }
  return {
    container,
    flush,
    destroy,
    update: async (next) => {
      setOptions((old) => ({ ...old, ...next }))
      await flush()
    },
  }
})
