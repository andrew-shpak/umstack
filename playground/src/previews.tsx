import { createRoot, createElement, on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import {
  Counter, Toggle,
  Button, ButtonGroup,
  Input,
  Modal, ModalHeader, ModalBody, ModalFooter,
} from 'library'
import type { ButtonVariant, SemanticColor, InputVariant } from 'library'

/* ── Helpers ───────────────────────────────────── */

function Section(_h: Handle, _s: {} = {}) {
  return ({ label, children }: { label: string; children?: any }) => (
    <div class="showcase__section">
      <h3 class="showcase__label">{label}</h3>
      <div class="showcase__row">{children}</div>
    </div>
  )
}

function LabeledItem(_h: Handle, _s: {} = {}) {
  return ({ label, children }: { label?: string; children?: any }) => (
    <div class="showcase__item">
      {label && <span class="showcase__item-label">{label}</span>}
      {children}
    </div>
  )
}

/* ── Button Showcase ───────────────────────────── */

const VARIANTS: ButtonVariant[] = ['solid', 'bordered', 'light', 'flat', 'faded', 'shadow', 'ghost']
const COLORS: SemanticColor[] = ['default', 'primary', 'secondary', 'success', 'warning', 'danger']

function ButtonShowcase(handle: Handle) {
  let sec = Section(handle)
  let item = LabeledItem(handle)

  // Create variant buttons (primary color)
  let variantBtns = VARIANTS.map(v => {
    let render = Button(handle, { variant: v, color: 'primary' })
    return { variant: v, render }
  })

  // Create color buttons (solid variant)
  let colorBtns = COLORS.map(c => {
    let render = Button(handle, { variant: 'solid', color: c })
    return { color: c, render }
  })

  // Sizes
  let sm = Button(handle, { variant: 'solid', color: 'primary', size: 'sm' })
  let md = Button(handle, { variant: 'solid', color: 'primary', size: 'md' })
  let lg = Button(handle, { variant: 'solid', color: 'primary', size: 'lg' })

  // States
  let loading = Button(handle, { variant: 'solid', color: 'primary' })
  let disabled = Button(handle, { variant: 'solid', color: 'primary' })

  // Icon only
  let iconSm = Button(handle, { variant: 'solid', color: 'primary', size: 'sm', iconOnly: true })
  let iconMd = Button(handle, { variant: 'solid', color: 'primary', size: 'md', iconOnly: true })
  let iconLg = Button(handle, { variant: 'solid', color: 'primary', size: 'lg', iconOnly: true })

  // Radius
  let radiusFull = Button(handle, { variant: 'solid', color: 'primary', radius: 'full' })
  let radiusNone = Button(handle, { variant: 'solid', color: 'primary', radius: 'none' })

  // Ghost hover
  let ghostBtns = COLORS.map(c => {
    let render = Button(handle, { variant: 'ghost', color: c })
    return { color: c, render }
  })

  // ButtonGroup
  let grpBtn = Button(handle, { variant: 'bordered', color: 'primary' })

  let group = ButtonGroup(handle, { variant: 'bordered', color: 'primary' })

  return () => (
    <div class="showcase">
      {sec({
        label: 'Variants',
        children: variantBtns.map(b =>
          item({ label: b.variant, children: b.render({ children: b.variant }) })
        ),
      })}

      {sec({
        label: 'Colors · solid',
        children: colorBtns.map(b =>
          item({ label: b.color, children: b.render({ children: b.color }) })
        ),
      })}

      {sec({
        label: 'Colors · ghost',
        children: ghostBtns.map(b =>
          item({ label: b.color, children: b.render({ children: b.color }) })
        ),
      })}

      {sec({
        label: 'Sizes',
        children: [
          item({ label: 'sm', children: sm({ children: 'Small' }) }),
          item({ label: 'md', children: md({ children: 'Medium' }) }),
          item({ label: 'lg', children: lg({ children: 'Large' }) }),
        ],
      })}

      {sec({
        label: 'Radius',
        children: [
          item({ label: 'full', children: radiusFull({ children: 'Pill' }) }),
          item({ label: 'none', children: radiusNone({ children: 'Sharp' }) }),
        ],
      })}

      {sec({
        label: 'Icon only',
        children: [
          item({ label: 'sm', children: iconSm({ children: '✕' }) }),
          item({ label: 'md', children: iconMd({ children: '✕' }) }),
          item({ label: 'lg', children: iconLg({ children: '✕' }) }),
        ],
      })}

      {sec({
        label: 'States',
        children: [
          item({ label: 'loading', children: loading({ loading: true, children: 'Saving…' }) }),
          item({ label: 'disabled', children: disabled({ disabled: true, children: 'Disabled' }) }),
        ],
      })}

      {sec({
        label: 'Button Group',
        children: group({
          children: [
            grpBtn({ children: 'Left' }),
            grpBtn({ children: 'Center' }),
            grpBtn({ children: 'Right' }),
          ],
        }),
      })}
    </div>
  )
}

/* ── Input Showcase ────────────────────────────── */

const INPUT_VARIANTS: InputVariant[] = ['flat', 'bordered', 'faded', 'underlined']

function InputShowcase(handle: Handle) {
  let sec = Section(handle)

  // Variants
  let variantInputs = INPUT_VARIANTS.map(v => {
    let render = Input(handle, { variant: v, labelPlacement: 'outside' })
    return { variant: v, render }
  })

  // Label placements
  let inside = Input(handle, { variant: 'bordered', labelPlacement: 'inside' })
  let outside = Input(handle, { variant: 'bordered', labelPlacement: 'outside' })
  let outsideLeft = Input(handle, { variant: 'bordered', labelPlacement: 'outside-left' })

  // Sizes
  let sm = Input(handle, { variant: 'bordered', size: 'sm', labelPlacement: 'outside' })
  let md = Input(handle, { variant: 'bordered', size: 'md', labelPlacement: 'outside' })
  let lg = Input(handle, { variant: 'bordered', size: 'lg', labelPlacement: 'outside' })

  // Colors
  let colorInputs = COLORS.map(c => {
    let render = Input(handle, { variant: 'bordered', color: c, labelPlacement: 'outside' })
    return { color: c, render }
  })

  // States
  let errorInput = Input(handle, { variant: 'bordered', labelPlacement: 'outside' })
  let disabledInput = Input(handle, { variant: 'bordered', labelPlacement: 'outside' })
  let requiredInput = Input(handle, { variant: 'bordered', labelPlacement: 'outside' })
  let noClear = Input(handle, { variant: 'bordered', labelPlacement: 'outside', clearable: false })

  return () => (
    <div class="showcase">
      {sec({
        label: 'Variants',
        children: (
          <div class="showcase__grid">
            {variantInputs.map(v =>
              v.render({ label: v.variant, placeholder: `${v.variant} variant` })
            )}
          </div>
        ),
      })}

      {sec({
        label: 'Label placements',
        children: (
          <div class="showcase__grid">
            {inside({ label: 'Inside', placeholder: 'Label inside field…' })}
            {outside({ label: 'Outside', placeholder: 'Label above field…' })}
            {outsideLeft({ label: 'Left', placeholder: 'Label left of field…' })}
          </div>
        ),
      })}

      {sec({
        label: 'Sizes',
        children: (
          <div class="showcase__grid">
            {sm({ label: 'Small', placeholder: 'sm' })}
            {md({ label: 'Medium', placeholder: 'md' })}
            {lg({ label: 'Large', placeholder: 'lg' })}
          </div>
        ),
      })}

      {sec({
        label: 'Colors · bordered',
        children: (
          <div class="showcase__grid">
            {colorInputs.map(c =>
              c.render({ label: c.color, placeholder: `Focus to see ${c.color} color` })
            )}
          </div>
        ),
      })}

      {sec({
        label: 'States',
        children: (
          <div class="showcase__grid">
            {errorInput({
              label: 'With error',
              placeholder: 'Invalid input',
              errorMessage: 'This field is required',
            })}
            {requiredInput({
              label: 'Required',
              placeholder: 'Required field',
              required: true,
            })}
            {disabledInput({
              label: 'Disabled',
              placeholder: 'Cannot type here',
              disabled: true,
            })}
            {noClear({
              label: 'No clear button',
              placeholder: 'clearable: false',
            })}
          </div>
        ),
      })}
    </div>
  )
}

/* ── Modal Showcase ────────────────────────────── */

function ModalShowcase(handle: Handle) {
  let sec = Section(handle)

  // State for each modal
  let showDefault = false
  let showBlur = false
  let showLg = false
  let showFull = false

  // Modal instances (cast handle — Modal expects Handle<ModalContext>)
  let h = handle as any
  let defaultModal = Modal(h, { size: 'md', backdrop: 'opaque' })
  let blurModal = Modal(h, { size: 'md', backdrop: 'blur' })
  let lgModal = Modal(h, { size: 'lg', backdrop: 'opaque' })
  let fullModal = Modal(h, { size: 'full', backdrop: 'opaque' })

  let header = ModalHeader(handle)
  let body = ModalBody(handle)
  let footer = ModalFooter(handle)

  let okBtn = Button(handle, { variant: 'solid', color: 'primary', size: 'sm' })
  let cancelBtn = Button(handle, { variant: 'light', color: 'default', size: 'sm' })

  return () => (
    <div class="showcase">
      {sec({
        label: 'Open modals',
        children: [
          <button
            class="showcase__trigger"
            mix={[on('click', () => { showDefault = true; handle.update() })]}
          >
            Default (md)
          </button>,
          <button
            class="showcase__trigger"
            mix={[on('click', () => { showBlur = true; handle.update() })]}
          >
            Blur backdrop
          </button>,
          <button
            class="showcase__trigger"
            mix={[on('click', () => { showLg = true; handle.update() })]}
          >
            Large (lg)
          </button>,
          <button
            class="showcase__trigger"
            mix={[on('click', () => { showFull = true; handle.update() })]}
          >
            Fullscreen
          </button>,
        ],
      })}

      {defaultModal({
        open: showDefault,
        onOpenChange: (v: boolean) => { showDefault = v; handle.update() },
        children: [
          header({ children: 'Default Modal' }),
          body({ children: <p>This is a standard modal with an opaque backdrop. Press Escape or click the backdrop to close.</p> }),
          footer({
            children: [
              cancelBtn({ children: 'Cancel', mix: [on('click', () => { showDefault = false; handle.update() })] }),
              okBtn({ children: 'Confirm', mix: [on('click', () => { showDefault = false; handle.update() })] }),
            ],
          }),
        ],
      })}

      {blurModal({
        open: showBlur,
        onOpenChange: (v: boolean) => { showBlur = v; handle.update() },
        children: [
          header({ children: 'Blur Backdrop' }),
          body({ children: <p>This modal uses a blur backdrop with reduced opacity overlay and a backdrop-filter blur effect.</p> }),
          footer({
            children: okBtn({ children: 'Got it', mix: [on('click', () => { showBlur = false; handle.update() })] }),
          }),
        ],
      })}

      {lgModal({
        open: showLg,
        onOpenChange: (v: boolean) => { showLg = v; handle.update() },
        children: [
          header({ children: 'Large Modal' }),
          body({ children: <p>This modal uses the large (lg) size preset, giving it a max-width of 32rem. Useful for forms and detailed content.</p> }),
          footer({
            children: okBtn({ children: 'Close', mix: [on('click', () => { showLg = false; handle.update() })] }),
          }),
        ],
      })}

      {fullModal({
        open: showFull,
        onOpenChange: (v: boolean) => { showFull = v; handle.update() },
        children: [
          header({ children: 'Fullscreen Modal' }),
          body({ children: <p>This modal covers the entire viewport. Ideal for immersive content or mobile experiences.</p> }),
          footer({
            children: okBtn({ children: 'Close', mix: [on('click', () => { showFull = false; handle.update() })] }),
          }),
        ],
      })}
    </div>
  )
}

/* ── Preview registry ──────────────────────────── */

const previews: Record<string, (container: HTMLElement) => void> = {
  counter(container) {
    let root = createRoot(container)
    root.render(createElement(Counter as any, {}))
  },
  toggle(container) {
    let root = createRoot(container)
    root.render(createElement(Toggle as any, {}))
  },
  button(container) {
    let root = createRoot(container)
    root.render(createElement(ButtonShowcase as any, {}))
  },
  input(container) {
    let root = createRoot(container)
    root.render(createElement(InputShowcase as any, {}))
  },
  modal(container) {
    let root = createRoot(container)
    root.render(createElement(ModalShowcase as any, {}))
  },
}

export function renderPreview(slug: string, container: HTMLElement): boolean {
  let render = previews[slug]
  if (!render) return false
  render(container)
  return true
}

export function hasPreview(slug: string): boolean {
  return slug in previews
}
