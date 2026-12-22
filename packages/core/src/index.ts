export { NativeSelectController } from './native-select.js'
export type { NativeSelectOptions } from './native-select.js'
export { progressPercent } from './progress.js'
export { clickOnActivationKey } from './activation.js'
export { decimalPlaces, stepNumberValue } from './number-input.js'
export type { NumberStepOptions } from './number-input.js'
import './css/theme.css'
import './css/animations.css'
export { cssLength, tooltipPlacementSide, updateScrollShadow, observeScrollShadow } from './layout.js'
export { ToastTimer, bindToastTimer } from './toast-timer.js'
export { selectUploadFiles, formatFileSize, uploadRejectionMessage, syncUploadInput, UploadController } from './upload.js'
export type { UploadOptions, RejectedFile, UploadControllerOptions } from './upload.js'
export { CollectionState, CollectionTypeahead, CollectionController } from './collection.js'
export type { CollectionItem, CollectionOptions } from './collection.js'
export { CheckboxGroupState } from './checkbox-group.js'
export type { CheckboxGroupOptions, CheckboxGroupConfiguration, CheckboxGroupSnapshot, CheckboxGroupBinding } from './checkbox-group.js'
import './css/checkbox-group.css'
export { clampPage, pageCount, paginationItems, paginationTarget, paginationKeyTarget, paginationControls } from './pagination.js'
export type { PaginationItem, PaginationControlValue, PaginationOptions, PaginationControl } from './pagination.js'
import './css/pagination.css'
// @umstack/core — shared utilities, types + CSS
import './css/button.css'
import './css/input.css'
import './css/modal.css'
import './css/divider.css'
import './css/spacer.css'
import './css/skeleton.css'
import './css/code.css'
import './css/kbd.css'
import './css/spinner.css'
import './css/progress.css'
import './css/progress-circle.css'
import './css/link.css'
import './css/checkbox.css'
import './css/radio.css'
import './css/switch.css'
import './css/slider.css'
import './css/toggle-button.css'
import './css/textarea.css'
import './css/card.css'
import './css/alert.css'
import './css/avatar.css'
import './css/badge.css'
import './css/chip.css'
import './css/image.css'
import './css/scroll-shadow.css'
import './css/snippet.css'
import './css/user.css'
import './css/breadcrumbs.css'
import './css/number-input.css'
import './css/accordion.css'
import './css/tabs.css'
import './css/upload.css'
import './css/input-otp.css'
import './css/table.css'
import './css/navbar.css'
import './css/popover.css'
import './css/tooltip.css'
import './css/dropdown.css'
import './css/select.css'
import './css/autocomplete.css'
import './css/date-picker.css'
import './css/calendar.css'
import './css/date-input.css'
import './css/drawer.css'
import './css/alert-dialog.css'
import './css/listbox.css'
import './css/menu.css'
import './css/toast.css'
import './css/ripple.css'
import './css/form.css'

export function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

export { xIcon } from './icons.js'
export { triggerRipple, attachRipple } from './ripple.js'
export type { RippleOptions } from './ripple.js'

export type {
  ButtonVariant,
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  Shadow,
  LabelPlacement,
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
  Orientation,
  SpinnerVariant,
  LinkColor,
  LinkUnderline,
  ToggleVariant,
  KbdKey,
  CardRadius,
  AlertVariant,
  ChipVariant,
  BadgeVariant,
  BadgePlacement,
  BadgeShape,
  SnippetVariant,
  TabsVariant,
  AccordionVariant,
  SelectionMode,
  TableLayout,
  NavbarMaxWidth,
  BreadcrumbUnderline,
  DrawerSize,
  DrawerPlacement,
  TooltipPlacement,
  TooltipColor,
  PopoverPlacement,
  SelectOption,
  AutocompleteItem,
  AlertDialogSize,
  ToastVariant,
  ToastPlacement,
  ValidationBehavior,
  ValidationState,
} from './types.js'
export { parseDateValue, dateLocale, dateCalendar, calendarDate, currentDate, formatCalendarDate, dateValidation } from './date.js'
export type { DateConstraints, CalendarIdentifier, DateValue, DayOfWeek } from './date.js'
export {
  formatDatePickerValue,
  parseDatePickerValue,
  getMonthStart,
  addDatePickerDays,
  addDatePickerMonths,
  getDatePickerWeekdayLabels,
  getDatePickerMonthTitle,
  getDatePickerDays,
} from './date-picker-grid.js'
export type { DatePickerDay } from './date-picker-grid.js'
export { CalendarState } from './calendar.js'
export type { CalendarOptions, CalendarCell, CalendarMonth } from './calendar.js'
export { DateFieldState, dateSegmentKey } from './date-field.js'
export type { DateFieldOptions, DateSegment, DateSegmentType, DateGranularity } from './date-field.js'

export { AutocompleteState, autocompleteContains } from './autocomplete.js'
export type { AutocompleteOptions, AutocompleteRow, AutocompleteWindow } from './autocomplete.js'
export { AutocompleteController } from './autocomplete-controller.js'
export type { AutocompleteElements } from './autocomplete-controller.js'
export { DialogController } from './dialog.js'
export type { DialogOptions, DialogCloseReason, DialogCloseDetails } from './dialog.js'
export { avatarInitials, AvatarImageController, avatarGroupCount, AvatarGroupController } from './avatar.js'
export type { AvatarImageStatus, AvatarImageOptions, AvatarGroupOptions } from './avatar.js'

export { CopyController } from './copy-button.js'
export type { CopyState, CopyControllerOptions } from './copy-button.js'
import './css/empty-state.css'
import './css/stat.css'
import './css/copy-button.css'
import './css/search-input.css'
import './css/stepper.css'
import './css/nav-link.css'
export { accessibilityAttributes, mergeAriaIds, syncAriaAttributes, describeTooltipTrigger } from './a11y.js'
export type { AccessibilityProps } from './a11y.js'
export { createMediaQuery, reducedMotionQuery } from './media-query.js'
import './css/a11y.css'

export * from './application-components.js'
export * from './search-input.js'
export * from './stepper.js'

import './css/layout.css'
import './css/timeline.css'
import './css/key-value.css'
import './css/banner.css'
import './css/floating-action.css'
import './css/sidebar-nav.css'
export * from './layout-components.js'
export { Debouncer } from './debounce.js'
export { bindHotkey } from './hotkey.js'
export type { HotkeyOptions } from './hotkey.js'
export { observeInteractOutside } from './interact-outside.js'
export { observeElementSize } from './element-size.js'
export type { ElementSize } from './element-size.js'
export { Announcer } from './announcer.js'
export type { AnnouncementPoliteness } from './announcer.js'
