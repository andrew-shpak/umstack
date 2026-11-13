<script lang="ts">
  import type { ApplicationOptions } from '../../core/test-support/application-components-contract.js'
  import { EmptyState } from '../src/empty-state.js'
  import { Stat } from '../src/stat.js'
  import { NavLink } from '../src/nav-link.js'
  import { CopyButton } from '../src/copy-button.js'
  import { SearchInput } from '../src/search-input.js'
  import { Stepper, StepperItem } from '../src/stepper.js'

  import { untrack } from 'svelte'
  let { initial }: { initial: ApplicationOptions } = $props()
  let options = $state(untrack(() => initial))
  export function update(next: ApplicationOptions) {
    options = { ...options, ...next }
  }
</script>

<form>
  <EmptyState title="No courses" description="Create a course" /><Stat
    label="Courses"
    value="42"
    trend="5%"
    direction="up"
  />
  <NavLink href="/courses" active disabled={options.disabledLink}
    >Courses</NavLink
  ><CopyButton text="course" {...options.copy} /><SearchInput
    label="Search"
    name="query"
    {...options.search}
  />
  <Stepper {...options.stepper}
    ><StepperItem value="details" title="Details" /><StepperItem
      value="blocked"
      title="Blocked"
      disabled
    /><StepperItem value="review" title="Review" /></Stepper
  >
</form>
