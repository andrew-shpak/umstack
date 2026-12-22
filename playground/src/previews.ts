import { withFrameworkPreview } from './framework-application-components'
import { withCatalogPreview } from './framework-catalog'
import { withDialogFrameworkPreview } from './framework-dialogs'
import '@umstack/web'
import { workflowPreview } from './workflow-example'
import { copyButtonPreview, emptyStatePreview, navLinkPreview, searchInputPreview, statPreview, stepperPreview } from './umsystem-examples'
import {
  aspectRatioPreview,
  bannerPreview,
  containerPreview,
  counterPreview,
  dividerPreview,
  floatingActionPreview,
  gridPreview,
  keyValuePreview,
  scrollAreaPreview,
  sidebarNavPreview,
  spacerPreview,
  stackPreview,
  tagPreview,
  timelinePreview,
} from './layout-previews'
import { hooksPreview } from './hooks-preview'
import { buttonGroupPreview, buttonPreview, iconButtonPreview, togglePreview } from './action-previews'
import {
  checkboxGroupPreview,
  checkboxPreview,
  fileUploadPreview,
  formPreview,
  inputOtpPreview,
  inputPreview,
  numberInputPreview,
  radioPreview,
  selectPreview,
  sliderPreview,
  switchPreview,
  textareaPreview,
  toggleButtonPreview,
} from './form-previews'
import { autocompletePreview, multiAutocompletePreview } from './autocomplete-previews'
import { calendarPreview, dateInputPreview, datePickerPreview } from './date-previews'
import {
  avatarPreview,
  badgePreview,
  cardPreview,
  chipPreview,
  codePreview,
  imagePreview,
  kbdPreview,
  snippetPreview,
  tablePreview,
  userPreview,
} from './data-display-previews'
import { listPreview, menuPreview } from './collection-previews'
import { alertPreview, progressCirclePreview, progressPreview, skeletonPreview, spinnerPreview, toastPreview } from './feedback-previews'
import { accordionPreview, breadcrumbPreview, linkPreview, navbarPreview, paginationPreview, tabsPreview } from './navigation-previews'
import { alertDialogPreview, drawerPreview, dropdownPreview, modalPreview, popoverPreview, tooltipPreview } from './overlay-previews'

/* ── Preview registry ─────────────────────────── */

const previews: Record<string, (container: HTMLElement) => void | (() => void)> = {
  'umsystem-workflow': workflowPreview,
  'copy-button': withFrameworkPreview(copyButtonPreview, 'copy-button'),
  'empty-state': withFrameworkPreview(emptyStatePreview, 'empty-state'),
  'search-input': withFrameworkPreview(searchInputPreview, 'search-input'),
  stat: withFrameworkPreview(statPreview, 'stat'),
  stepper: withFrameworkPreview(stepperPreview, 'stepper'),
  'nav-link': withFrameworkPreview(navLinkPreview, 'nav-link'),
  autocomplete: autocompletePreview,
  'multi-autocomplete': withCatalogPreview(multiAutocompletePreview, 'multi-autocomplete'),
  calendar: withCatalogPreview(calendarPreview, 'calendar'),
  'date-input': withCatalogPreview(dateInputPreview, 'date-input'),
  'checkbox-group': withCatalogPreview(checkboxGroupPreview, 'checkbox-group'),
  pagination: withCatalogPreview(paginationPreview, 'pagination'),
  form: formPreview,
  button: buttonPreview,
  input: inputPreview,
  textarea: textareaPreview,
  checkbox: checkboxPreview,
  radio: radioPreview,
  switch: switchPreview,
  select: selectPreview,
  'number-input': numberInputPreview,
  slider: sliderPreview,
  'toggle-button': toggleButtonPreview,
  'input-otp': inputOtpPreview,
  card: cardPreview,
  avatar: avatarPreview,
  user: userPreview,
  badge: badgePreview,
  chip: chipPreview,
  table: tablePreview,
  divider: dividerPreview,
  skeleton: skeletonPreview,
  code: codePreview,
  kbd: kbdPreview,
  snippet: snippetPreview,
  image: imagePreview,
  tabs: tabsPreview,
  accordion: accordionPreview,
  breadcrumb: breadcrumbPreview,
  navbar: navbarPreview,
  link: linkPreview,
  alert: alertPreview,
  spinner: spinnerPreview,
  progress: progressPreview,
  'progress-circle': progressCirclePreview,
  modal: withDialogFrameworkPreview(modalPreview, 'modal'),
  'alert-dialog': withDialogFrameworkPreview(alertDialogPreview, 'alert-dialog'),
  drawer: withDialogFrameworkPreview(drawerPreview, 'drawer'),
  popover: popoverPreview,
  tooltip: tooltipPreview,
  dropdown: dropdownPreview,
  'icon-button': iconButtonPreview,
  toast: toastPreview,
  toggle: togglePreview,
  'button-group': buttonGroupPreview,
  'date-picker': datePickerPreview,
  'file-upload': fileUploadPreview,
  spacer: spacerPreview,
  list: listPreview,
  menu: menuPreview,
  'scroll-area': scrollAreaPreview,
  stack: withCatalogPreview(stackPreview, 'stack'),
  grid: withCatalogPreview(gridPreview, 'grid'),
  container: withCatalogPreview(containerPreview, 'container'),
  'aspect-ratio': withCatalogPreview(aspectRatioPreview, 'aspect-ratio'),
  timeline: withCatalogPreview(timelinePreview, 'timeline'),
  'key-value': withCatalogPreview(keyValuePreview, 'key-value'),
  banner: withCatalogPreview(bannerPreview, 'banner'),
  'sidebar-nav': withCatalogPreview(sidebarNavPreview, 'sidebar-nav'),
  'floating-action': withCatalogPreview(floatingActionPreview, 'floating-action'),
  tag: tagPreview,
  counter: counterPreview,
  hooks: withCatalogPreview(hooksPreview, 'hooks'),
}

let activeCleanup: (() => void) | undefined
export function disposePreview() {
  activeCleanup?.()
  activeCleanup = undefined
}

export function renderPreview(slug: string, container: HTMLElement): boolean {
  disposePreview()
  const render = previews[slug]
  if (!render) return false
  activeCleanup = render(container) || undefined
  return true
}

export function hasPreview(slug: string): boolean {
  return slug in previews
}
