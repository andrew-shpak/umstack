const accordion = `<Accordion>
  <AccordionItem title="Course dates" defaultOpen>
    The course starts on September 8.
  </AccordionItem>
  <AccordionItem title="Assessment">Submit the final project by December 4.</AccordionItem>
</Accordion>`

const breadcrumbs = `<Breadcrumbs>
  <BreadcrumbItem href="/courses">Courses</BreadcrumbItem>
  <BreadcrumbItem isCurrent>Course details</BreadcrumbItem>
</Breadcrumbs>`

function navbar(toggle = '', menu = '') {
  return `<Navbar>
  <NavbarBrand><a href="/">Course portal</a></NavbarBrand>
  <NavbarContent justify="end">
    <NavbarItem active><a href="/courses" aria-current="page">Courses</a></NavbarItem>
    <NavbarMenuToggle${toggle}></NavbarMenuToggle>
  </NavbarContent>
  <NavbarMenu${menu}>
    <a href="/reports" role="menuitem">Reports</a>
  </NavbarMenu>
</Navbar>`
}

const stepper = `<Stepper label="Course setup" defaultActiveStep="details">
  <StepperItem value="details" title="Course details"></StepperItem>
  <StepperItem value="students" title="Students"></StepperItem>
  <StepperItem value="review" title="Review"></StepperItem>
</Stepper>`

const tabs = `<Tabs defaultSelectedKey="summary">
  <TabList ariaLabel="Course sections">
    <Tab id="summary">Summary</Tab>
    <Tab id="schedule">Schedule</Tab>
  </TabList>
  <TabPanel id="summary">Course overview</TabPanel>
  <TabPanel id="schedule">Sessions and deadlines</TabPanel>
</Tabs>`

const tabParts = `<Tabs>
  <TabList ariaLabel="Course sections">
    <Tab tabId="summary" selected>Summary</Tab>
  </TabList>
  <TabPanel tabId="summary">Course overview</TabPanel>
</Tabs>`

const table = `<Table aria-label="Course enrollment">
  <TableHeader>
    <TableRow>
      <TableColumn>Course</TableColumn>
      <TableColumn>Enrollment</TableColumn>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Algorithms</TableCell>
      <TableCell>24 students</TableCell>
    </TableRow>
  </TableBody>
</Table>`
const tableFooter = '<TableFooter>1 course</TableFooter>'
const tableWithFooter = `<div>
${table.split('\n').map(line => `  ${line}`).join('\n')}
  ${tableFooter}
</div>`

const listbox = `<Listbox aria-label="Course" selectionMode="single">
  <ListboxSection title="Computer science">
    <ListboxItem selected>Algorithms</ListboxItem>
    <ListboxItem>Operating systems</ListboxItem>
  </ListboxSection>
</Listbox>`
const keyedListbox = listbox
  .replace('<ListboxItem selected>', '<ListboxItem value="algorithms" selected>')
  .replace('<ListboxItem>', '<ListboxItem value="systems">')

const menu = `<Menu aria-label="File actions">
  <MenuSection title="Manage file">
    <MenuItem>Rename file</MenuItem>
    <MenuDivider></MenuDivider>
    <MenuItem danger>Delete file</MenuItem>
  </MenuSection>
</Menu>`
const keyedMenu = menu
  .replace('<MenuItem>', '<MenuItem value="rename">')
  .replace('<MenuItem danger>', '<MenuItem value="delete" danger>')

export const examples = [
  {
    components: ['accordion', 'accordion-item'],
    notes: 'Give each disclosure a descriptive title. Keep native disclosure behavior and use stable item keys for group selection in Web and Remix.',
    markup: accordion,
    variants: { web: accordion.replace('defaultOpen', 'default-open') },
  },
  {
    components: ['breadcrumbs', 'breadcrumb-item'],
    notes: 'Link parent pages with real destinations. Mark the final item as current so assistive technology can identify the page.',
    markup: breadcrumbs,
    variants: { web: breadcrumbs.replace('isCurrent', 'current') },
  },
  {
    components: ['nav-link'],
    notes: 'Derive the active state from the current route and provide a real href. A disabled NavLink omits its destination and leaves the tab order.',
    markup: `<nav aria-label="Course navigation">
  <NavLink href="/courses" active>Courses</NavLink>
  <NavLink href="/reports">Reports</NavLink>
</nav>`,
  },
  {
    components: ['navbar', 'navbar-brand', 'navbar-content', 'navbar-item', 'navbar-menu-toggle', 'navbar-menu'],
    notes: 'Use real links for the brand and destinations. Web associates the toggle and menu within the same navbar and closes the menu on Escape. Framework examples pass one owner-controlled state to the toggle and menu. Extend that owner to manage keyboard dismissal and focus return when those behaviors are needed.',
    markup: navbar(' isOpen={menuOpen} onChange={setMenuOpen}', ' isOpen={menuOpen}'),
    variants: {
      web: navbar(),
      remix: navbar(' isOpen={menuOpen} menuId="course-menu" onChange={open => { menuOpen = open; handle.update() }}', ' id="course-menu" isOpen={menuOpen}'),
      vue: navbar(' :isOpen="menuOpen" @change="menuOpen = $event"', ' :isOpen="menuOpen"'),
      svelte: navbar(' isOpen={menuOpen} onChange={open => { menuOpen = open }}', ' isOpen={menuOpen}'),
      solid: navbar(' isOpen={menuOpen()} onChange={setMenuOpen}', ' isOpen={menuOpen()}'),
      angular: navbar(' [isOpen]="menuOpen()" (onChange)="menuOpen.set($event)"', ' [isOpen]="menuOpen()"'),
    },
    variantSetup: {
      remix: { body: 'let menuOpen = false' },
      react: { imports: ["import { useState } from 'react'"], body: 'const [menuOpen, setMenuOpen] = useState(false)' },
      vue: { imports: ["import { ref } from 'vue'"], body: 'const menuOpen = ref(false)' },
      svelte: { body: 'let menuOpen = $state(false)' },
      solid: { imports: ["import { createSignal } from 'solid-js'"], body: 'const [menuOpen, setMenuOpen] = createSignal(false)' },
      angular: { imports: ["import { signal } from '@angular/core'"], body: 'readonly menuOpen = signal(false)' },
    },
  },
  {
    components: ['pagination'],
    notes: 'Give each paginator a label tied to its results. Set total to the number of pages and map page-change notifications to data loading when the selected page comes from a URL or server.',
    markup: '<Pagination label="Course results" total={12} defaultPage={3} showControls></Pagination>',
    variants: {
      web: '<Pagination label="Course results" total="12" page="3" show-controls></Pagination>',
    },
  },
  {
    components: ['stepper', 'stepper-item'],
    notes: 'Give the stepper a process-specific navigation label and each item a stable value. Use panelId only when the matching content panel exists. If you control activeStep, decide whether to accept each request before changing the displayed step.',
    markup: stepper,
    variants: { web: stepper.replace('defaultActiveStep', 'default-active-step') },
  },
  {
    components: ['tabs', 'tab-list', 'tab', 'tab-panel'],
    notes: 'Name the tab list and use matching keys for each tab and its panel. Web, Remix, React and Solid manage group selection in these examples. Vue, Svelte and Angular show the selected tab and panel markup. Applications using those parts for multiple panels must manage selection, visibility and keyboard focus.',
    markup: tabs,
    variants: {
      web: tabs.replace('defaultSelectedKey', 'default-selected-key')
        .replace('ariaLabel', 'aria-label')
        .replaceAll(' id=', ' tab-id='),
      vue: tabParts,
      svelte: tabParts,
      angular: tabParts,
    },
  },
  {
    components: ['table', 'table-header', 'table-column', 'table-body', 'table-row', 'table-cell', 'table-footer'],
    notes: 'Name the native table and use column headers for the data. TableFooter renders summary content in a div. Place it after the framework table. Web accepts the footer as a child and moves it outside the native table.',
    markup: tableWithFooter,
    variants: {
      web: table.replace('</Table>', `  ${tableFooter}\n</Table>`),
      vue: tableWithFooter.replace('aria-label', 'ariaLabel'),
    },
  },
  {
    components: ['listbox', 'listbox-item', 'listbox-section'],
    notes: 'Give the collection an accessible name and keep option content noninteractive. Web and Remix use stable values for selection and built-in keyboard navigation. The other adapter examples show option state and structure. For a standard single-choice field, prefer Select and its native form behavior.',
    markup: listbox,
    variants: {
      web: keyedListbox.replace('selectionMode', 'selection-mode'),
      remix: keyedListbox,
    },
  },
  {
    components: ['menu', 'menu-item', 'menu-section', 'menu-divider'],
    notes: 'Name the menu, group related commands and keep dividers decorative. Wire application actions using each adapter’s event API. Web and Remix provide collection keyboard navigation and close requests. For a popup, the owner is responsible for dismissing it and restoring focus to its trigger.',
    markup: menu,
    variants: {
      web: keyedMenu,
      remix: keyedMenu,
    },
  },
  {
    components: ['sidebar-nav', 'sidebar-nav-group'],
    notes: 'Name the navigation landmark and organize links inside native <details> disclosure groups. Compose with NavLink and mark the active destination.',
    markup: `<SidebarNav label="Course sections">
  <SidebarNavGroup title="Settings" defaultOpen>
    <NavLink href="/courses/roles" active>Roles</NavLink>
    <NavLink href="/courses/billing">Billing</NavLink>
  </SidebarNavGroup>
</SidebarNav>`,
  },
]
