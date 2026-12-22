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
  {
    components: ['stack'],
    notes: 'Arrange children in a vertical or horizontal flex stack with shared gap, alignment, distribution, and wrapping. Defaults to vertical with a 1rem gap.',
    markup: `<Stack direction="horizontal" gap={12} align="center" justify="between" wrap>
  <span>Linear Algebra</span>
  <button type="button">Enroll</button>
</Stack>`,
  },
  {
    components: ['grid'],
    notes: 'Use columns for a fixed track count or minItemWidth (min-item-width in Web) for an auto-fitting responsive grid. When minItemWidth is set, it takes precedence over columns.',
    markup: `<Grid minItemWidth={240} gap="1rem">
  <div>Module 1</div>
  <div>Module 2</div>
</Grid>`,
  },
  {
    components: ['container'],
    notes: 'Center page content within a maximum width (sm, md, lg, xl, 2xl, or full; defaults to lg). Set flush to remove responsive inline padding.',
    markup: `<Container size="md">
  <p>Course syllabus overview.</p>
</Container>`,
  },
  {
    components: ['aspect-ratio'],
    notes: 'Constrain media children to a numeric ratio or CSS aspect-ratio expression (defaults to 16 / 9). Provide meaningful alt text on images.',
    markup: `<AspectRatio ratio="4 / 3">
  <img src="/avatar-demo.svg" alt="Course cover" />
</AspectRatio>`,
  },
  {
    components: ['timeline', 'timeline-item'],
    notes: 'Give the timeline an accessible label; the rendered ordered list keeps role="list" for Safari. Mark the active step with current (aria-current="step") and supply dateTime (date-time in Web) when showing dates.',
    markup: `<Timeline label="Course history">
  <TimelineItem title="Created" time="1 September" dateTime="2026-09-01">Draft saved.</TimelineItem>
  <TimelineItem title="Review" color="primary" current>Waiting for faculty approval.</TimelineItem>
</Timeline>`,
  },
  {
    components: ['key-value', 'key-value-item'],
    notes: 'Pair semantic labels (<dt>) with values (<dd>) in a description list. Use vertical orientation for narrow containers and divided to separate rows.',
    markup: `<KeyValue divided>
  <KeyValueItem label="Credits">5 ECTS</KeyValueItem>
  <KeyValueItem label="Format">Hybrid</KeyValueItem>
</KeyValue>`,
  },
  {
    components: ['banner'],
    notes: 'Use Banner for static announcements (role="region"), not live alerts. Give the region a specific label; dismissing hides it and fires the dismiss callback once.',
    markup: `<Banner label="Maintenance" color="warning" dismissible closeLabel="Hide notice">
  Scheduled maintenance tonight at 23:00 UTC.
</Banner>`,
  },
  {
    components: ['floating-action'],
    notes: 'Use a fixed-position native button for a primary screen action. label is required: it renders as visible text when extended and as aria-label otherwise. Place the preview inside a transformed or contain: layout ancestor to scope fixed positioning locally.',
    markup: '<FloatingAction label="Add course" extended placement="bottom-end" color="primary" icon="+"></FloatingAction>',
    variants: {
      web: `<FloatingAction label="Add course" extended placement="bottom-end" color="primary">
  <span slot="icon">+</span>
</FloatingAction>`,
      vue: `<FloatingAction label="Add course" extended placement="bottom-end" color="primary">
  <template #icon>+</template>
</FloatingAction>`,
      svelte: `<FloatingAction label="Add course" extended placement="bottom-end" color="primary">
  {#snippet icon()}+{/snippet}
</FloatingAction>`,
      angular: `<FloatingAction label="Add course" extended placement="bottom-end" color="primary">
  <span icon>+</span>
</FloatingAction>`,
    },
  },
]
