export type ButtonVariant = 'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'ghost'
export type InputVariant = 'flat' | 'bordered' | 'faded' | 'underlined'
export type SemanticColor = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
export type Size = 'sm' | 'md' | 'lg'
export type Radius = 'none' | 'sm' | 'md' | 'lg' | 'full'
export type Shadow = 'none' | 'sm' | 'md' | 'lg'
export type LabelPlacement = 'inside' | 'outside' | 'outside-left'

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'
export type ModalRadius = 'none' | 'sm' | 'md' | 'lg'
export type ModalPlacement = 'auto' | 'center' | 'top' | 'top-center' | 'bottom' | 'bottom-center'
export type ModalBackdrop = 'transparent' | 'opaque' | 'blur'
export type ModalScrollBehavior = 'normal' | 'inside' | 'outside'

// Phase 1 types
export type Orientation = 'horizontal' | 'vertical'
export type SpinnerVariant = 'default' | 'gradient' | 'spinner' | 'simple' | 'wave' | 'dots'
export type LinkColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'foreground'
export type LinkUnderline = 'none' | 'always' | 'hover' | 'active' | 'focus'
export type ToggleVariant = 'default' | 'ghost'

export type KbdKey =
  | 'command'
  | 'shift'
  | 'ctrl'
  | 'option'
  | 'enter'
  | 'delete'
  | 'escape'
  | 'tab'
  | 'capslock'
  | 'up'
  | 'right'
  | 'down'
  | 'left'
  | 'pageup'
  | 'pagedown'
  | 'home'
  | 'end'
  | 'help'
  | 'space'

// Phase 2 types
export type CardRadius = 'none' | 'sm' | 'md' | 'lg'
export type AlertVariant = 'solid' | 'bordered' | 'flat' | 'faded'
export type ChipVariant = 'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'dot'
export type BadgeVariant = 'solid' | 'flat' | 'faded' | 'shadow'
export type BadgePlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
export type BadgeShape = 'circle' | 'rectangle'
export type SnippetVariant = 'flat' | 'solid' | 'bordered' | 'shadow'
export type TabsVariant = 'solid' | 'bordered' | 'light' | 'underlined'
export type AccordionVariant = 'light' | 'bordered' | 'shadow' | 'splitted'
export type SelectionMode = 'single' | 'multiple'
export type TableLayout = 'auto' | 'fixed'
export type NavbarMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
export type BreadcrumbUnderline = 'always' | 'hover' | 'active' | 'focus'

// Phase 3-4 types
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom'
export type TooltipPlacement = 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end' | 'right' | 'right-start' | 'right-end'
export type TooltipColor = 'default' | 'foreground' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface AutocompleteItem {
  value: string
  label: string
  textValue?: string
  section?: string
  description?: string
  disabled?: boolean
}

// Phase 4 types
export type AlertDialogSize = 'xs' | 'sm' | 'md' | 'lg'

// Phase 5 types
export type ToastVariant = 'solid' | 'bordered' | 'flat' | 'faded'

// Form / validation
export type ValidationBehavior = 'native' | 'aria'
export type ValidationState = 'valid' | 'invalid' | 'warning'
export type ToastPlacement =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'
