# Native HTML component audit

Reviewed the public component families in `packages/{web,remix,react,vue,svelte,solid,angular}/src` on 2026-11-13. This is a semantic/implementation review, not a claim of complete interaction parity between adapters.

## Rule

Build on the HTML element that supplies the behavior whenever the public contract fits it. Use CSS for appearance and JavaScript for the behavior HTML does not provide. A custom-element host or framework component is fine when its rendered control is native. Adding an ARIA role alone does not implement keyboard, focus, validation, or form behavior.

## Inventory

| Component families | Native foundation and review result |
| --- | --- |
| Button, ButtonGroup | `button` for actions, `a` for links; a grouping container is appropriate. React renders native controls directly; Solid/Angular wrappers delegate to Web controls. |
| Input, SearchInput, Textarea, NumberInput | `input` / `textarea`; preserve native names, labels, validity and disabled behavior. Number steppers use buttons. |
| Checkbox, CheckboxGroup, Radio, RadioGroup, Switch | Native checkbox/radio inputs; `fieldset`/`legend` for CheckboxGroup. Radio/Switch containers provide grouping and styling. |
| Slider | `input type="range"`; do not replace its native keyboard behavior with an ARIA slider. |
| Select | **Changed:** visible `select`/`option` in all seven adapters, replacing simulated combobox/listbox pickers and hidden form surrogates. |
| Autocomplete, MultiAutocomplete | Native text input plus ARIA listbox and native selected-value form fields. Keep the custom suggestion layer: filtering, async results and removable multiple selections exceed the single-choice Select contract. |
| InputOTP | Native inputs; retain segmentation and focus movement. |
| DateInput, Calendar, DatePicker | Native inputs, calendar table, select/button navigation and Popover API. Segmented dates, unavailable dates and international calendars require custom composition; a plain date input would change the contract. |
| Form | Native `form`. |
| Modal, Drawer, AlertDialog | Native `dialog` and shared lifecycle/controller. `alertdialog` adds semantics without replacing modal behavior. |
| Accordion, AccordionItem | Native `details` / `summary`, with collection state layered on top. |
| Popover, Tooltip, Dropdown | Native Popover API and native invoker where appropriate. Tooltip retains hover/focus timing and accessible description association. |
| DropdownItem | **Changed:** native `button type="button"` with real disabled behavior. Content is a label/icon, not another interactive control. |
| Menu, MenuItem, MenuSection | ARIA composite: preserve its explicit contract for embedded interactive descendants. Wrapping the whole item in a button would create invalid nested controls. |
| MenuDivider, Divider | **Changed:** MenuDivider uses `hr` across adapters; Divider already does. |
| Listbox, ListboxItem, ListboxSection | ARIA composite for rich, multi-selection and range-selection items. Simple single-choice form selection belongs in Select. |
| Tabs, TabList, Tab, TabPanel | Native tab buttons plus ARIA tab relationships; HTML has no native tab-panel widget. |
| Table, TableHeader, TableBody, TableRow, TableColumn, TableCell, TableFooter | Native table structure, with layout containers only outside the table. |
| Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuToggle | Semantic page/header containers and native toggle buttons; retain links supplied as content. |
| Breadcrumbs, BreadcrumbItem, Pagination, NavLink | Native `nav`, lists, links and buttons. |
| Progress, ProgressCircle | **Changed:** one native `progress` supplies accessible progress state in every adapter. Existing CSS/SVG tracks are presentation, preserving stripes, animation and ring styling. |
| Upload | Native file input with labels/buttons and optional drop behavior. |
| ToggleButton, ToggleButtonGroup, CopyButton | Native buttons; clipboard behavior and pressed/group state are enhancements. |
| Image, Avatar, AvatarGroup, User | Native images plus fallback/content/group containers. |
| Code, Kbd, Snippet | Native `code`, `kbd`, `pre` and copy button. |
| Stat | Native `dl`, `dt`, `dd` where implemented. |
| Stepper, StepperItem | Native navigation/list/buttons plus current-step state. |
| Card, CardHeader, CardBody, CardFooter | Structural container, `header` and `footer`. A card can contain actions; turning the whole container into a button is invalid for interactive descendants. `pressable` styling alone is not an action API; use an actual button/link for the action. |
| Alert, Toast, ToastRegion | Status/alert semantics on containers, with native dismiss buttons; HTML has no matching notification control. |
| Badge, Chip, EmptyState, ScrollShadow, Skeleton, Spacer, Spinner | Presentation/status containers; native dismiss buttons where applicable. There is no more specific HTML control to substitute. |

Not every family is exported by every adapter. Wrapper adapters retain their existing Web Component registration requirements; this review does not claim they are independently registered at runtime.

## Changed contracts

Select keeps its value, appearance, label, helper, clearable and selection callback APIs. The browser now owns picker placement, opening/closing, keyboard navigation, touch UI and typeahead. Internal `.select-listbox`, `.select-option` and custom popup state are no longer public customization targets. The native field is `.select-native` inside the existing styled wrapper. React and Solid DropdownItem event/ref types now describe the native button. The clear button is keyboard reachable and never submits the form.

Select supports `aria-label`, `aria-labelledby`, and `aria-describedby` in all seven adapters. Use `label` for a visible label or `aria-labelledby` to reference existing visible text. The native select receives these attributes and combines external descriptions with its active helper or error. Vue also accepts the equivalent camel-case props `ariaLabel`, `ariaLabelledby`, and `ariaDescribedby`.

Native form values are synchronized before selection callbacks. Disabled fields are excluded from submission; required validation runs on the actual visible field. Accepted resets restore the initial default without a selection callback; cancelled resets preserve the value. Remix/React/Solid controlled values remain owned by the caller. Vue/Svelte/Angular keep their existing model/binding conventions.

Native progress starts at zero, so public `min`/`minValue` and `max`/`maxValue` ranges are converted to a clamped 0–100 percentage. An indeterminate control omits `value` completely. `ProgressCircle` accepts `label` for an accessible task name; its default name is “Progress”. Web circular updates retain authored content instead of nesting the previous generated circle.

## Verification boundaries

Core tests cover numeric normalization and native Select state/form ownership. Mounted Web, Remix, Vue, Solid and Svelte regressions cover the corresponding native controls; type and build checks cover all adapters. Browser picker interaction, actual Popover/dialog focus behavior, visual layout and screen-reader behavior require browser verification. These are not established by jsdom or static type checks.

Select accessibility tests mount all seven adapters, including Angular's compiled package. The Chromium playground test checks the combobox's computed name and description, focus, and submitted value as validation changes.

References: [HTML select](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element), [HTML progress](https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element).

Validated snapshot (committed base `0399709` plus this task): `pnpm build`, `pnpm typecheck` and `pnpm test` passed, with 818 package entry paths and 1,187 tests. Browser test sources were updated but were not run. The shared checkout was concurrently changing dependencies and unrelated components, so its transient full-suite failures are not claimed as verified by this snapshot.
