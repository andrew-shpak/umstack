/** @jsxImportSource react */
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { EmptyState } from '@umstack/react/empty-state'
import { Stat } from '@umstack/react/stat'
import { NavLink } from '@umstack/react/nav-link'
import { CopyButton } from '@umstack/react/copy-button'
import { SearchInput } from '@umstack/react/search-input'
import { Stepper, StepperItem } from '@umstack/react/stepper'

function Example(p: { kind: string }) {
  const [result, setResult] = useState('')
  return (
    <div>
      {p.kind === 'empty-state' && (
        <EmptyState
          title="No matching courses"
          description="Adjust the search or create your first course."
          action={
            <button type="button" onClick={() => setResult('Course created')}>
              Create course
            </button>
          }
        />
      )}
      {p.kind === 'stat' && (
        <Stat
          label="Active courses"
          value="42"
          trend="5 this semester"
          direction="up"
          tone="success"
        />
      )}
      {p.kind === 'nav-link' && (
        <nav aria-label="Course navigation">
          <NavLink href="#/components/nav-link" active>
            Courses
          </NavLink>
          <NavLink disabled>Archived courses</NavLink>
        </nav>
      )}
      {p.kind === 'copy-button' && (
        <CopyButton
          text="https://umsystem.example/courses"
          label="Copy course link"
          onCopy={() => setResult('Link copied')}
          onCopyError={() => setResult('Clipboard unavailable')}
        />
      )}
      {p.kind === 'search-input' && (
        <form onSubmit={(event) => event.preventDefault()}>
          <SearchInput
            label="Search courses"
            name="query"
            placeholder="Type a course name"
            onSearch={(value) => setResult(`Searching for: ${value}`)}
          />
          <button type="reset">Reset search</button>
        </form>
      )}
      {p.kind === 'stepper' && (
        <Stepper
          label="Course setup"
          onActiveStepChange={(value) => setResult(`Current step: ${value}`)}
        >
          <StepperItem
            value="details"
            title="Details"
            description="Name the course"
          />
          <StepperItem value="students" title="Students" />
          <StepperItem value="review" title="Review" />
        </Stepper>
      )}
      <output aria-live="polite">{result}</output>
    </div>
  )
}

export function mount(container: HTMLElement, kind: string) {
  const root = createRoot(container)
  root.render(<Example kind={kind} />)
  return () => root.unmount()
}
