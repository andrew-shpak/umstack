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
  KbdKey,
} from './types.js'
