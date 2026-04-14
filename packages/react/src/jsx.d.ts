import type {
  ButtonVariant,
  SemanticColor,
  Size,
  Radius,
  InputVariant,
  LabelPlacement,
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
  Shadow,
} from '@umstack/core'

type Booleanish = boolean | 'true' | 'false'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'um-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        variant?: ButtonVariant
        color?: SemanticColor
        size?: Size
        radius?: Radius
        'full-width'?: Booleanish
        'icon-only'?: Booleanish
        'disable-animation'?: Booleanish
        disabled?: Booleanish
        loading?: Booleanish
        'spinner-placement'?: 'start' | 'end'
        href?: string
        type?: string
        name?: string
        value?: string
        form?: string
        title?: string
      }, HTMLElement>

      'um-button-group': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        variant?: ButtonVariant
        color?: SemanticColor
        size?: Size
        'full-width'?: Booleanish
      }, HTMLElement>

      'um-input': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        variant?: InputVariant
        color?: SemanticColor
        size?: Size
        radius?: Radius
        'label-placement'?: LabelPlacement
        type?: string
        name?: string
        value?: string
        placeholder?: string
        label?: string
        description?: string
        'error-message'?: string
        disabled?: Booleanish
        readonly?: Booleanish
        required?: Booleanish
        clearable?: string
        autocomplete?: string
        minlength?: string | number
        maxlength?: string | number
        min?: string | number
        max?: string | number
        step?: string | number
        pattern?: string
      }, HTMLElement>

      'um-modal': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        open?: Booleanish
        size?: ModalSize
        radius?: ModalRadius
        placement?: ModalPlacement
        shadow?: Shadow
        backdrop?: ModalBackdrop
        'scroll-behavior'?: ModalScrollBehavior
        'no-dismiss'?: Booleanish
        'no-keyboard-dismiss'?: Booleanish
        'hide-close-button'?: Booleanish
        'disable-animation'?: Booleanish
      }, HTMLElement>

      'um-modal-header': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
      'um-modal-body': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
      'um-modal-footer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
    }
  }
}
