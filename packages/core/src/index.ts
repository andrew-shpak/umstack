// @umstack/core — shared utilities, types + CSS
import './css/button.css'
import './css/input.css'
import './css/modal.css'

export function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

export { xIcon } from './icons.js'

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
} from './types.js'
