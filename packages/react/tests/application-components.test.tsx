import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { StrictMode, act } from 'react'
import { applicationComponentsContract } from '../../core/test-support/application-components-contract.js'
import type { ApplicationOptions } from '../../core/test-support/application-components-contract.js'
import { EmptyState } from '../src/empty-state.js'
import { Stat } from '../src/stat.js'
import { NavLink } from '../src/nav-link.js'
import { CopyButton } from '../src/copy-button.js'
import { SearchInput } from '../src/search-input.js'
import { Stepper, StepperItem } from '../src/stepper.js'
function Demo({ options: o }: { options: ApplicationOptions }) {
  return (
    <form>
      <EmptyState title="No courses" description="Create a course" />
      <Stat label="Courses" value="42" trend="5%" direction="up" />
      <NavLink href="/courses" active disabled={o.disabledLink}>
        Courses
      </NavLink>
      <CopyButton text="course" {...o.copy} />
      <SearchInput label="Search" name="query" {...o.search} />
      <Stepper {...o.stepper}>
        <StepperItem value="details" title="Details" />
        <StepperItem value="blocked" title="Blocked" disabled />
        <StepperItem value="review" title="Review" />
      </Stepper>
    </form>
  )
}

applicationComponentsContract('react', async (initial) => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let options = initial
  const draw = () =>
    flushSync(() =>
      root.render(
        <StrictMode>
          <Demo options={options} />
        </StrictMode>,
      ),
    )
  draw()
  const flush = async () => {
    await act(async () => {
      await Promise.resolve()
    })
  }
  return {
    container,
    flush,
    update: async (next) => {
      options = { ...options, ...next }
      draw()
      await flush()
    },
    destroy: () => flushSync(() => root.unmount()),
  }
})
