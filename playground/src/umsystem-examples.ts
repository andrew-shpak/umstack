const colors = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

const collectionIcon = `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5h16v14H4zM4 9h16M8 13h8M8 16h5" /></svg>`
const peopleIcon = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" /></svg>`

function showcase(...sections: string[]): string {
  return `<div class="showcase">${sections.join('')}</div>`
}

function section(label: string, content: string): string {
  return `<div class="showcase__section"><h3 class="showcase__label">${label}</h3><div class="showcase__row">${content}</div></div>`
}

function item(label: string, content: string): string {
  return `<div class="showcase__item"><span class="showcase__item-label">${label}</span>${content}</div>`
}

export function emptyStatePreview(container: HTMLElement) {
  container.innerHTML = showcase(
    section('Collection with an action', `<um-empty-state data-demo="collection" title="No courses yet" description="Create a course to start planning your semester.">
      <span slot="icon">${collectionIcon}</span>
      <um-button slot="action" color="primary" variant="flat" data-action="create-course">Create course</um-button>
    </um-empty-state><output data-result aria-live="polite">No courses have been created.</output>`),
    section('Compact', `<um-empty-state title="No search results" description="Try a different name or clear the filters." size="compact" shadow="none">
      <span slot="icon">${collectionIcon}</span>
      <um-button slot="action" color="secondary" variant="flat" size="sm" data-action="clear-filters">Clear filters</um-button>
    </um-empty-state><output data-filter-result aria-live="polite"></output>`),
    section('Unframed', `<um-empty-state title="No notifications" description="You are up to date." variant="unframed"><span slot="icon">${collectionIcon}</span></um-empty-state>`),
    section('Rich title and description', `<um-empty-state size="compact" heading-level="2">
      <span slot="icon">${peopleIcon}</span><span slot="title">No students in <strong>this group</strong></span>
      <span slot="description">Invite students to <strong>Group CS-101</strong> to begin.</span>
    </um-empty-state>`),
    section('Motion disabled', `<um-empty-state title="Nothing to review" size="compact" disable-animation><span slot="icon">${collectionIcon}</span></um-empty-state>`),
  )
  container.querySelector('[data-action="create-course"]')!.addEventListener('click', () => {
    const collection = container.querySelector('[data-demo="collection"]')!
    collection.setAttribute('title', 'Course created')
    collection.setAttribute('description', 'Introduction to Programming is ready for students.')
    container.querySelector('[data-result]')!.textContent = 'Created: Introduction to Programming'
  })
  container.querySelector('[data-action="clear-filters"]')!.addEventListener('click', () => {
    container.querySelector('[data-filter-result]')!.textContent = 'Filters cleared. You can search again.'
  })
}

export function statPreview(container: HTMLElement) {
  container.innerHTML = showcase(
    section('Semantic tones', colors.map((tone, index) => item(tone, `<um-stat tone="${tone}" label="Enrolled students" value="${120 + index * 24}" accent-value><span slot="icon">${peopleIcon}</span></um-stat>`)).join('')),
    section('Variants', [
      item('card', `<um-stat label="Active courses" value="42" tone="primary" variant="card"><span slot="icon">${collectionIcon}</span></um-stat>`),
      item('metric', '<um-stat label="Departments" value="12" tone="success" variant="metric"></um-stat>'),
      item('panel', `<um-stat label="Faculties" value="7" tone="secondary" variant="panel"><span slot="icon">${collectionIcon}</span></um-stat>`),
    ].join('')),
    section('Live metric with rich content', `<um-stat data-demo="live-stat" tone="success" variant="panel" label="Registered students" value="128" description="This semester" trend="8 this week" direction="up" accent-value>
      <span slot="icon">${peopleIcon}</span><strong slot="label">Registered students</strong><span slot="description">Current semester</span>
    </um-stat><um-button data-action="register-student" color="success" variant="flat">Register student</um-button><output data-result aria-live="polite">128 students registered.</output>`),
    section('Trend directions', [
      '<um-stat label="Attendance" value="94%" trend="3% this month" direction="up" tone="success"></um-stat>',
      '<um-stat label="Pending reviews" value="18" trend="4 fewer this week" direction="down" tone="warning"></um-stat>',
      '<um-stat label="Rooms" value="36" trend="Unchanged" direction="neutral" disable-animation></um-stat>',
    ].join('')),
  )
  let registered = 128
  container.querySelector('[data-action="register-student"]')!.addEventListener('click', () => {
    registered++
    container.querySelector('[data-demo="live-stat"]')!.setAttribute('value', String(registered))
    container.querySelector('[data-result]')!.textContent = `${registered} students registered.`
  })
}

export function searchInputPreview(container: HTMLElement) {
  container.innerHTML = showcase(
    section('Debounced collection search', `<um-search-input data-demo="search" label="Search courses" placeholder="Try programming or design" variant="bordered" color="primary" debounce-ms="300" description="Results update after 300 ms. Clear to restore every course."></um-search-input>
      <output data-search-result aria-live="polite">Showing all courses.</output><ul data-courses></ul>`),
    section('Semantic colors', colors.map(color => item(color, `<um-search-input color="${color}" variant="bordered" size="sm" label="${color} search" placeholder="Search" debounce-ms="0"></um-search-input>`)).join('')),
    section('States', [
      '<um-search-input label="Initial query" default-value="Semester" description="An uncontrolled initial query."></um-search-input>',
      '<um-search-input label="Disabled search" value="Unavailable" disabled></um-search-input>',
      '<um-search-input label="Readonly search" value="Locked query" readonly></um-search-input>',
      '<um-search-input label="Search without motion" disable-animation></um-search-input>',
    ].join('')),
  )
  const courses = ['Introduction to Programming', 'Database Design', 'Interaction Design', 'Applied Mathematics']
  const result = container.querySelector('[data-search-result]')!
  const list = container.querySelector('[data-courses]')!
  const renderCourses = (query: string) => {
    const matches = courses.filter(course => course.toLowerCase().includes(query.toLowerCase()))
    list.replaceChildren(...matches.map(course => {
      const entry = document.createElement('li')
      entry.textContent = course
      return entry
    }))
    result.textContent = query ? `${matches.length} courses match “${query}”.` : 'Showing all courses.'
  }
  renderCourses('')
  const search = container.querySelector('[data-demo="search"]')!
  search.addEventListener('um-value-change', event => {
    const { value } = (event as CustomEvent<{ value: string }>).detail
    result.textContent = value ? `Searching for “${value}”…` : 'Clearing search…'
  })
  search.addEventListener('um-search', event => renderCourses((event as CustomEvent<{ value: string }>).detail.value))
  search.addEventListener('um-clear', () => renderCourses(''))
}

export function copyButtonPreview(container: HTMLElement) {
  container.innerHTML = showcase(
    section('Copy with status feedback', `<um-copy-button data-demo="copy" text="https://umsystem.example/courses/programming" label="Copy course link" pending-label="Copying link…" copied-label="Link copied" error-label="Could not copy link" color="primary" variant="flat"></um-copy-button>
      <code style="overflow-wrap: anywhere;">https://umsystem.example/courses/programming</code>
      <output data-result aria-live="polite">Copy the course link, then paste it into another field.</output><label style="display: flex; flex-direction: column; gap: .5rem; max-width: 100%;">Paste the copied link <input type="text" placeholder="Paste here" style="width: 100%; min-width: 0; box-sizing: border-box;"></label>`),
    section('Semantic colors', colors.map(color => item(color, `<um-copy-button text="UMSystem ${color}" label="Copy ${color}" color="${color}" variant="flat"></um-copy-button>`)).join('')),
    section('States', [
      '<um-copy-button text="Disabled text" label="Disabled" disabled></um-copy-button>',
      '<um-copy-button text="No animation" label="Copy without motion" disable-animation></um-copy-button>',
      '<um-copy-button text="Longer feedback" label="Keep confirmation" reset-delay="5000" color="success"></um-copy-button>',
      '<um-copy-button text="Icon button" label="Copy course code" icon-only color="secondary"></um-copy-button>',
    ].join('')),
  )
  const copy = container.querySelector('[data-demo="copy"]')!
  copy.addEventListener('um-copy', event => {
    const { text } = (event as CustomEvent<{ text: string }>).detail
    container.querySelector('[data-result]')!.textContent = `Copied: ${text}`
  })
  copy.addEventListener('um-copy-error', () => {
    container.querySelector('[data-result]')!.textContent = 'The browser could not copy the link. You can select and copy it manually.'
  })
}

export function stepperPreview(container: HTMLElement) {
  const steps = `<um-stepper-item value="details" title="Course details" description="Name and subject"><span slot="icon">${collectionIcon}</span></um-stepper-item>
    <um-stepper-item value="students" title="Students" description="Enroll your group"><span slot="icon">${peopleIcon}</span><strong slot="title">Students</strong><span slot="description">Enroll your <strong>group</strong></span></um-stepper-item>
    <um-stepper-item value="review" title="Review" description="Check and publish"></um-stepper-item>`
  container.innerHTML = showcase(
    section('Interactive course setup', `<um-stepper data-demo="stepper" label="Course setup" active-step="details">${steps}</um-stepper>
      <output data-result aria-live="polite">Current step: Course details</output>
      <div class="showcase__row"><um-button data-action="previous-step" color="default" variant="flat">Previous</um-button>
      <um-button data-action="next-step" color="primary" variant="flat">Next</um-button></div>`),
    section('Validation feedback', `<um-stepper label="Enrollment validation" active-step="students">
      <um-stepper-item value="details" title="Course details" completed></um-stepper-item>
      <um-stepper-item value="students" title="Students" error error-message="Choose at least one student"><span slot="error-message">Choose <strong>at least one</strong> student</span></um-stepper-item>
      <um-stepper-item value="review" title="Review" disabled></um-stepper-item>
    </um-stepper>`),
    section('Vertical', `<um-stepper label="Vertical course setup" orientation="vertical" default-active-step="students">${steps}</um-stepper>`),
    section('Disabled and reduced motion', `<um-stepper label="Disabled course setup" active-step="students" disabled disable-animation>${steps}</um-stepper>`),
  )
  const stepper = container.querySelector('[data-demo="stepper"]')!
  const values = ['details', 'students', 'review']
  const titles = ['Course details', 'Students', 'Review']
  let current = 0
  const select = (value: string) => {
    const index = values.indexOf(value)
    if (index < 0) return
    current = index
    stepper.setAttribute('active-step', value)
    container.querySelector('[data-result]')!.textContent = `Current step: ${titles[current]}`
    container.querySelector('[data-action="previous-step"]')!.toggleAttribute('disabled', current === 0)
    container.querySelector('[data-action="next-step"]')!.toggleAttribute('disabled', current === values.length - 1)
  }
  stepper.addEventListener('um-change', event => select((event as CustomEvent<{ activeStep: string }>).detail.activeStep))
  container.querySelector('[data-action="previous-step"]')!.addEventListener('click', () => select(values[Math.max(0, current - 1)]!))
  container.querySelector('[data-action="next-step"]')!.addEventListener('click', () => select(values[Math.min(values.length - 1, current + 1)]!))
  select('details')
}

export function navLinkPreview(container: HTMLElement) {
  container.innerHTML = showcase(
    section('Navigation with an explicit active page', `<nav aria-label="Course sections" data-demo="nav" style="display: grid; gap: .5rem; width: min(15rem, 100%); min-width: 0;">
      <um-nav-link href="#overview" data-page="Overview" active><span slot="icon">${collectionIcon}</span><strong>Overview</strong></um-nav-link>
      <um-nav-link href="#students" data-page="Students"><span slot="icon">${peopleIcon}</span>Students<um-chip slot="end" color="primary" size="sm">128</um-chip></um-nav-link>
      <um-nav-link href="#reviews" data-page="Reviews">Reviews<span slot="end">3 pending</span></um-nav-link>
      <um-nav-link href="#restricted" data-page="Restricted" disabled><span slot="icon">${collectionIcon}</span>Restricted section</um-nav-link>
    </nav><output data-result aria-live="polite">Active page: Overview</output>`),
    section('Sizes', [
      item('sm', '<um-nav-link href="#small" size="sm" active>Small navigation</um-nav-link>'),
      item('md', '<um-nav-link href="#medium" size="md" active>Medium navigation</um-nav-link>'),
      item('lg', '<um-nav-link href="#large" size="lg" active>Large navigation</um-nav-link>'),
    ].join('')),
    section('Rich label and content', `<um-nav-link href="#profile" aria-label="My teaching profile" active>
      <span slot="icon">${peopleIcon}</span><span>My <strong>teaching profile</strong></span><span slot="end">↗</span>
    </um-nav-link>`),
    section('Motion disabled', '<um-nav-link href="#static" active disable-animation>Current section without motion</um-nav-link>'),
  )
  const links = container.querySelectorAll<HTMLElement>('[data-demo="nav"] um-nav-link')
  for (const link of links) {
    link.addEventListener('click', event => {
      event.preventDefault()
      if (link.hasAttribute('disabled')) return
      for (const candidate of links) candidate.toggleAttribute('active', candidate === link)
      container.querySelector('[data-result]')!.textContent = `Active page: ${link.dataset.page}`
    })
  }
  container.querySelectorAll('um-nav-link:not([data-page])').forEach(link => {
    link.addEventListener('click', event => event.preventDefault())
  })
}
