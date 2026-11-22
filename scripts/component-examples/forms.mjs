const cityItems = "[{ value: 'kyiv', label: 'Kyiv' }, { value: 'lviv', label: 'Lviv' }]"
const cityJson = '[{"value":"kyiv","label":"Kyiv"},{"value":"lviv","label":"Lviv"}]'

export const examples = [
  {
    components: ['input'],
    notes: 'Give the field a visible label and a form name. Put the expected format in the field type and keep supporting instructions in the description. React, Solid, and Angular Input wrap the registered Web Component.',
    markup: '<Input type="email" autocomplete="email" label="Work email" name="email" required></Input>',
    variants: {
      remix: `<Input label="Work email" name="email" required
  setup={{ type: 'email', autoComplete: 'email' }}></Input>`,
      vue: '<Input type="email" autoComplete="email" label="Work email" name="email" required></Input>',
      svelte: '<Input type="email" autoComplete="email" label="Work email" name="email" required></Input>',
    },
  },
  {
    components: ['textarea'],
    notes: 'Use a visible label and allow the native textarea to keep the draft and selection while help or errors change. The name identifies the value in FormData.',
    markup: '<Textarea label="Feedback" name="feedback" description="Include the course and lesson." required></Textarea>',
  },
  {
    components: ['number-input'],
    notes: 'Choose bounds and step for the domain and retain the field text during partial numeric edits. The form and legacy adapter callbacks expose the field value as a string.',
    markup: '<NumberInput label="Credits" name="credits" min={1} max={30} step={1} required></NumberInput>',
  },
  {
    components: ['checkbox'],
    notes: 'Use child content for the native checkbox label. An unchecked or disabled checkbox contributes no form entry. The value specifies what to submit when checked.',
    markup: '<Checkbox name="subscribe" value="weekly">Send weekly course updates</Checkbox>',
  },
  {
    components: ['checkbox-group'],
    notes: 'Use a group label and distinct child values. Read repeated form entries with FormData.getAll. When the group is required, at least one enabled option must be selected.',
    markup: `<CheckboxGroup label="Destinations" name="destinations" required>
  <Checkbox value="kyiv">Kyiv</Checkbox>
  <Checkbox value="lviv">Lviv</Checkbox>
</CheckboxGroup>`,
  },
  {
    components: ['radio-group', 'radio'],
    notes: 'Name the group, give each choice visible text and a distinct value, and set the form field name on the group. Arrow keys use the browser’s native single-selection behavior.',
    markup: `<RadioGroup aria-label="Class format" name="format" required>
  <Radio value="online">Online</Radio>
  <Radio value="in-person">In person</Radio>
</RadioGroup>`,
  },
  {
    components: ['switch'],
    notes: 'Use a stable label that describes the preference in either state. The native checked state drives the on/off announcement and form participation.',
    markup: '<Switch name="notifications" value="enabled">Course notifications</Switch>',
  },
  {
    components: ['slider'],
    notes: 'Make the range meaningful through its label, bounds, and step. Keep the native range input operable with arrow keys and pointer input.',
    markup: '<Slider label="Study hours per week" name="hours" min={1} max={20} step={1}></Slider>',
  },
  {
    components: ['select'],
    notes: 'Use a visible label, keep the prompt distinct from the option labels, and submit stable option values. Associate external instructions with aria-describedby so they can be read alongside field feedback.',
    markup: `<Select label="Campus" name="campus" placeholder="Choose a campus" required
  options={${cityItems}}></Select>`,
    variants: {
      web: `<Select label="Campus" name="campus" placeholder="Choose a campus" required
  options='${cityJson}'></Select>`,
    },
  },
  {
    components: ['autocomplete'],
    notes: 'Supply stable option values and meaningful labels. Keep options free of nested interactive elements so the combobox can manage keyboard navigation and focus.',
    markup: `<Autocomplete label="Home city" name="city" items={${cityItems}}></Autocomplete>`,
    variants: {
      web: `<Autocomplete label="Home city" name="city" items='${cityJson}'></Autocomplete>`,
    },
  },
  {
    components: ['multi-autocomplete'],
    notes: 'Use a distinct field name and stable option values. Read the selected destinations with FormData.getAll, and let the component manage focus when a selected tag is removed.',
    markup: `<MultiAutocomplete label="Destinations" name="destinations" items={${cityItems}}></MultiAutocomplete>`,
    variants: {
      web: `<MultiAutocomplete label="Destinations" name="destinations" items='${cityJson}'></MultiAutocomplete>`,
    },
  },
  {
    components: ['input-otp'],
    notes: 'Use the length specified by the verification flow. Preserve paste, supported one-time-code autofill, and per-digit labels. Read the completed code through the adapter’s value callback or binding.',
    markup: '<InputOTP length={6}></InputOTP>',
  },
  {
    components: ['calendar'],
    notes: 'Name the calendar for its purpose. ISO dates identify values, while the locale controls the displayed month, weekdays, and numbers. Use DateInput or DatePicker when the form needs to submit a value.',
    markup: '<Calendar label="Travel dates" defaultValue="2026-09-15" locale="en-US"></Calendar>',
  },
  {
    components: ['date-input'],
    notes: 'Set the expected locale and give the date field a name. The segments follow the locale, and the form submits an ISO date. Preserve keyboard access to each segment.',
    markup: '<DateInput label="Start date" name="startDate" locale="uk-UA" required></DateInput>',
  },
  {
    components: ['date-picker'],
    notes: 'Use ISO strings for dates and bounds. Give the field a persistent label and preserve the calendar’s keyboard dismissal and focus behavior. Check the adapter before using Web and Remix segmented-field features in another framework.',
    markup: '<DatePicker label="Booking date" name="booking" min="2026-09-10" max="2026-10-20" required></DatePicker>',
  },
  {
    components: ['search-input'],
    notes: 'Add a visible search label and a name so the query participates in form submission. Use the debounced search callback for suggestions and the immediate value callback if the UI needs to reflect edits as they occur.',
    markup: '<SearchInput label="Search courses" name="query" placeholder="Course title" debounceMs={250}></SearchInput>',
  },
  {
    components: ['upload'],
    notes: 'Use a named file field with a visible label and state which file types the app accepts. Keep the native browse and remove controls keyboard-accessible, and validate uploaded content on the receiving server.',
    markup: '<Upload label="Course outline" name="outline" description="Select a PDF." accept="application/pdf" required></Upload>',
  },
  {
    components: ['form'],
    notes: 'Keep inputs inside the native form and declare explicit submit and reset button types. Associate visible labels with all inputs. Use the adapter’s submit handler when the app needs to intercept native submission.',
    markup: `<Form aria-label="Course search">
  <label>Course title <input name="query" required /></label>
  <button type="submit">Search</button>
  <button type="reset">Reset</button>
</Form>`,
  },
]
