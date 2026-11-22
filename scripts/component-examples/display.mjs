export const examples = [
  {
    components: ['button'],
    notes: 'Use a button for actions and a link for navigation. Set the native type explicitly in forms and give icon-only actions an accessible name.',
    markup: '<Button type="button" variant="solid" color="primary">Save draft</Button>',
    variants: {
      remix: `<Button setup={{ type: 'button', variant: 'solid', color: 'primary' }}>Save draft</Button>`,
    },
  },
  {
    components: ['button-group'],
    notes: 'Group related actions and keep each button independently named. Use explicit submit or reset types when the action belongs to a form.',
    markup: `<ButtonGroup>
  <Button type="button">Previous slide</Button>
  <Button type="button">Next slide</Button>
</ButtonGroup>`,
    variants: {
      remix: `<ButtonGroup>
  <Button setup={{ type: 'button' }}>Previous slide</Button>
  <Button setup={{ type: 'button' }}>Next slide</Button>
</ButtonGroup>`,
    },
  },
  {
    components: ['copy-button'],
    notes: 'Use a task-specific label. Clipboard writes require a secure context and can fail, so keep the built-in status feedback available.',
    markup: `<CopyButton text="https://example.com/courses/42" label="Copy course link"
  copiedLabel="Course link copied"></CopyButton>`,
  },
  {
    components: ['link'],
    notes: 'Provide a real href and choose link text that describes the destination. Preserve native navigation and modifier-click behavior.',
    markup: '<Link href="/courses">Browse courses</Link>',
  },
  {
    components: ['toggle-button'],
    notes: 'Keep the label stable when the pressed state changes. Update the selected state from the application when the native button is activated.',
    markup: '<ToggleButton isSelected>Show archived courses</ToggleButton>',
    variants: {
      web: '<ToggleButton selected>Show archived courses</ToggleButton>',
    },
  },
  {
    components: ['toggle-button-group'],
    notes: 'Use a group for related independent toggles. Keep the pressed state of each button under the application owner, even when buttons share styling.',
    markup: `<ToggleButtonGroup>
  <ToggleButton isSelected>Show completed courses</ToggleButton>
  <ToggleButton>Show archived courses</ToggleButton>
</ToggleButtonGroup>`,
    variants: {
      web: `<ToggleButtonGroup aria-label="Course filters">
  <ToggleButton selected>Show completed courses</ToggleButton>
  <ToggleButton>Show archived courses</ToggleButton>
</ToggleButtonGroup>`,
    },
  },
  {
    components: ['avatar'],
    notes: 'Use alt text when the avatar conveys the person’s identity. If the adjacent text already names the person, use the adapter’s decorative option or an empty alt when supported.',
    markup: '<Avatar src="/avatar-demo.svg" name="Olena Kovalenko" alt="Olena Kovalenko"></Avatar>',
  },
  {
    components: ['avatar-group'],
    notes: 'Provide named avatars and verify any overflow count in the target adapter before limiting visible members. A person’s name should remain available outside the stack when it is needed to complete a task.',
    markup: `<AvatarGroup>
  <Avatar name="Olena Kovalenko" alt="Olena Kovalenko"></Avatar>
  <Avatar name="Taras Melnyk" alt="Taras Melnyk"></Avatar>
</AvatarGroup>`,
  },
  {
    components: ['badge'],
    notes: 'Put information needed to use a control in its accessible name or nearby text. A visual badge can summarize the same count.',
    markup: `<Badge content="3">
  <a href="/messages" aria-label="Messages, 3 unread">Messages</a>
</Badge>`,
  },
  {
    components: ['card', 'card-header', 'card-body', 'card-footer'],
    notes: 'Use the header for a heading, the body for related content, and the footer for actions. Keep actions as real buttons or links and avoid nested interactive controls.',
    markup: `<Card>
  <CardHeader><h2>Linear Algebra</h2></CardHeader>
  <CardBody><p>12 learning modules.</p></CardBody>
  <CardFooter><a href="/courses/algebra">Open Linear Algebra</a></CardFooter>
</Card>`,
  },
  {
    components: ['chip'],
    notes: 'Choose text that conveys the status without depending on color. Wire removal to application state before enabling a close control.',
    markup: '<Chip>Evening class</Chip>',
  },
  {
    components: ['code'],
    notes: 'Use inline Code for commands and identifiers. Render user-provided code as text.',
    markup: '<p>Run <Code>pnpm test</Code> to check your changes.</p>',
  },
  {
    components: ['divider'],
    notes: 'Use Divider for a boundary between content sections. Use layout spacing when the separation has no meaning.',
    markup: `<div>
  <p>Changes to your schedule</p>
  <Divider></Divider>
  <p>Published course materials</p>
</div>`,
  },
  {
    components: ['empty-state'],
    notes: 'Use the title to describe what is empty and show a relevant next action. Set the heading level to fit the surrounding page.',
    markup: `<EmptyState title="No courses yet" description="Create a course to begin planning.">
  <a href="/courses/new">Create course</a>
</EmptyState>`,
  },
  {
    components: ['image'],
    notes: 'Choose an alternative appropriate to the surrounding content. Give width and height when known to reserve space before the image loads.',
    markup: '<Image src="/avatar-demo.svg" alt="White profile silhouette on a blue background" width={80} height={80}></Image>',
  },
  {
    components: ['kbd'],
    notes: 'Use Kbd to document a shortcut or key. The target control or application implements the actual shortcut.',
    markup: '<p>Press <Kbd>Escape</Kbd> to dismiss the menu.</p>',
  },
  {
    components: ['progress'],
    notes: 'Give progress an accessible task label and keep the value within its configured range. Use indeterminate progress when the total is unknown.',
    markup: '<Progress label="Importing courses" value={40}></Progress>',
  },
  {
    components: ['progress-circle'],
    notes: 'Give the circle a task label so the progress remains understandable without the visual ring. Use determinate progress only when you have a usable total.',
    markup: '<ProgressCircle label="Indexing files" value={60}></ProgressCircle>',
  },
  {
    components: ['scroll-shadow'],
    notes: 'Constrain the block size of the rendered scroll area in application CSS so its content can overflow. Keep scrollbars visible and preserve keyboard access to content.',
    markup: `<ScrollShadow>
  <ul>
    <li><a href="/courses/algebra">Linear Algebra</a></li>
    <li><a href="/courses/physics">Physics</a></li>
    <li><a href="/courses/writing">Academic Writing</a></li>
  </ul>
</ScrollShadow>`,
    variants: {
      web: `<ScrollShadow label="Course list" style="height: 4rem">
  <ul>
    <li><a href="/courses/algebra">Linear Algebra</a></li>
    <li><a href="/courses/physics">Physics</a></li>
    <li><a href="/courses/writing">Academic Writing</a></li>
  </ul>
</ScrollShadow>`,
    },
  },
  {
    components: ['skeleton'],
    notes: 'Bind the loaded state to the request or data owner. If loading status needs to be announced, expose it on the surrounding region and keep the placeholder decorative.',
    markup: '<Skeleton isLoaded><p>12 courses are available.</p></Skeleton>',
    variants: {
      web: '<Skeleton loaded><p>12 courses are available.</p></Skeleton>',
      remix: '<Skeleton loaded><p>12 courses are available.</p></Skeleton>',
    },
  },
  {
    components: ['snippet'],
    notes: 'Keep the command text copyable on its own. The prompt symbol is presentation and should stay outside the copied command.',
    markup: '<Snippet>pnpm add @umstack/web</Snippet>',
  },
  {
    components: ['spacer'],
    notes: 'Use Spacer for visual spacing without adding a focus stop or an accessible label. CSS gap is also suitable between adjacent children of a layout.',
    markup: `<div>
  <p>Account settings</p>
  <Spacer y="1rem"></Spacer>
  <p>Notification preferences</p>
</div>`,
  },
  {
    components: ['spinner'],
    notes: 'Give a standalone spinner a label describing the pending task. Avoid repeating the same loading text when an adjacent live status already announces it.',
    markup: '<Spinner label="Loading courses"></Spinner>',
  },
  {
    components: ['stat'],
    notes: 'Include a label, a value, and units or a time range where they help interpretation. Write trend text so color and arrow direction are supplementary.',
    markup: `<Stat label="Course enrollments" value="72" description="Across all courses"
  trend="8 more this week" direction="up"></Stat>`,
  },
  {
    components: ['user'],
    notes: 'Use the visible name as the identifying text and show a useful secondary description. Keep a redundant portrait decorative.',
    markup: '<User name="Olena Kovalenko" description="Course coordinator"></User>',
  },
  {
    components: ['alert'],
    notes: 'State what happened and give users the information they need to respond. Use alert announcements for messages that warrant immediate attention.',
    markup: '<Alert title="Draft could not be saved" color="danger">Check your connection and try again.</Alert>',
    variants: {
      remix: `<Alert title="Draft could not be saved" setup={{ color: 'danger' }}>Check your connection and try again.</Alert>`,
    },
  },
]
