<script lang="ts">
  import { EmptyState } from '@umstack/svelte/empty-state'
  import { Stat } from '@umstack/svelte/stat'
  import { NavLink } from '@umstack/svelte/nav-link'
  import { CopyButton } from '@umstack/svelte/copy-button'
  import { SearchInput } from '@umstack/svelte/search-input'
  import { Stepper, StepperItem } from '@umstack/svelte/stepper'
  let { kind }: { kind: string } = $props()
  let result = $state('')
</script>

{#if kind === 'empty-state'}
  <EmptyState
    title="No matching courses"
    description="Adjust the search or create your first course."
  >
    {#snippet action()}<button
        type="button"
        onclick={() => (result = 'Course created')}>Create course</button
      >{/snippet}</EmptyState
  >
{:else if kind === 'stat'}<Stat
    label="Active courses"
    value="42"
    trend="5 this semester"
    direction="up"
    tone="success"
  />
{:else if kind === 'nav-link'}<nav aria-label="Course navigation">
    <NavLink href="#/components/nav-link" active>Courses</NavLink><NavLink
      disabled>Archived courses</NavLink
    >
  </nav>
{:else if kind === 'copy-button'}<CopyButton
    text="https://umsystem.example/courses"
    label="Copy course link"
    onCopy={() => (result = 'Link copied')}
    onCopyError={() => (result = 'Clipboard unavailable')}
  />
{:else if kind === 'search-input'}<form
    onsubmit={(event) => event.preventDefault()}
  >
    <SearchInput
      label="Search courses"
      name="query"
      placeholder="Type a course name"
      onSearch={(value) => (result = `Searching for: ${value}`)}
    /><button type="reset">Reset search</button>
  </form>
{:else if kind === 'stepper'}<Stepper
    label="Course setup"
    onActiveStepChange={(value) => (result = `Current step: ${value}`)}
    ><StepperItem
      value="details"
      title="Details"
      description="Name the course"
    /><StepperItem value="students" title="Students" /><StepperItem
      value="review"
      title="Review"
    /></Stepper
  >
{/if}
<output aria-live="polite">{result}</output>
