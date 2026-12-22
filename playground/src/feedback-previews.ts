import { item, section, showcase } from './showcase'
import type { UmToastOptions, UmToastRegion } from '@umstack/web'

/* ── Skeleton ─────────────────────────────────── */

export function skeletonPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Loading shapes', [
      item('line', '<um-skeleton style="width:200px;height:16px"></um-skeleton>'),
      item('circle', '<um-skeleton radius="full" style="width:48px;height:48px"></um-skeleton>'),
      item('rect', '<um-skeleton style="width:300px;height:100px"></um-skeleton>'),
    ].join('')),
    section('Radius', [
      item('none', '<um-skeleton radius="none" style="width:160px;height:24px"></um-skeleton>'),
      item('sm', '<um-skeleton radius="sm" style="width:160px;height:24px"></um-skeleton>'),
      item('md', '<um-skeleton radius="md" style="width:160px;height:24px"></um-skeleton>'),
      item('lg', '<um-skeleton radius="lg" style="width:160px;height:24px"></um-skeleton>'),
      item('full', '<um-skeleton radius="full" style="width:160px;height:24px"></um-skeleton>'),
    ].join('')),
    section('Card placeholder',
      `<div style="display:flex;flex-direction:column;gap:8px;width:260px">
        <um-skeleton style="width:100%;height:120px;border-radius:12px"></um-skeleton>
        <um-skeleton style="width:80%;height:16px"></um-skeleton>
        <um-skeleton style="width:60%;height:12px"></um-skeleton>
      </div>`
    ),
    section('Avatar + text row',
      `<div style="display:flex;align-items:center;gap:12px">
        <um-skeleton radius="full" style="width:40px;height:40px"></um-skeleton>
        <div style="display:flex;flex-direction:column;gap:6px">
          <um-skeleton style="width:140px;height:14px"></um-skeleton>
          <um-skeleton style="width:90px;height:10px"></um-skeleton>
        </div>
      </div>`
    ),
  )
}

/* ── Alert ────────────────────────────────────── */

export function alertPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        `<um-alert color="${color}" title="${color.charAt(0).toUpperCase() + color.slice(1)} alert">This is a ${color} alert description.</um-alert>`
      ).join('')
    ),
    section('Variants', [
      item('solid', '<um-alert variant="solid" color="primary" title="Solid">Solid variant alert.</um-alert>'),
      item('bordered', '<um-alert variant="bordered" color="primary" title="Bordered">Bordered variant alert.</um-alert>'),
      item('flat', '<um-alert variant="flat" color="primary" title="Flat">Flat variant alert.</um-alert>'),
      item('faded', '<um-alert variant="faded" color="primary" title="Faded">Faded variant alert.</um-alert>'),
    ].join('')),
    section('Radius', [
      item('none', '<um-alert radius="none" color="primary" title="Sharp">Radius none.</um-alert>'),
      item('sm', '<um-alert radius="sm" color="primary" title="Small">Radius small.</um-alert>'),
      item('md', '<um-alert radius="md" color="primary" title="Medium">Radius medium.</um-alert>'),
      item('lg', '<um-alert radius="lg" color="primary" title="Large">Radius large.</um-alert>'),
    ].join('')),
    section('Dismissible',
      '<um-alert color="warning" title="Heads up!" dismissible>You can dismiss this alert by clicking the close button.</um-alert>'
    ),
    section('Without title',
      '<um-alert color="primary">A short alert without a heading.</um-alert>'
    ),
  )
}

/* ── Spinner ──────────────────────────────────── */

export function spinnerPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Variants', [
      item('default', '<um-spinner color="primary"></um-spinner>'),
      item('wave', '<um-spinner variant="wave" color="primary"></um-spinner>'),
      item('dots', '<um-spinner variant="dots" color="primary"></um-spinner>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-spinner color="${color}"></um-spinner>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-spinner color="primary" size="sm"></um-spinner>'),
      item('md', '<um-spinner color="primary" size="md"></um-spinner>'),
      item('lg', '<um-spinner color="primary" size="lg"></um-spinner>'),
    ].join('')),
  )
}

/* ── Progress ─────────────────────────────────── */

export function progressPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Values', [
      item('25%', '<um-progress value="25" color="primary" label="Loading" show-value-label></um-progress>'),
      item('50%', '<um-progress value="50" color="primary" label="Halfway" show-value-label></um-progress>'),
      item('75%', '<um-progress value="75" color="primary" label="Almost" show-value-label></um-progress>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-progress value="60" color="${color}"></um-progress>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-progress value="60" color="primary" size="sm"></um-progress>'),
      item('md', '<um-progress value="60" color="primary" size="md"></um-progress>'),
      item('lg', '<um-progress value="60" color="primary" size="lg"></um-progress>'),
    ].join('')),
    section('Striped',
      item('striped', '<um-progress value="70" color="primary" striped label="Striped" show-value-label></um-progress>')
    ),
    section('Indeterminate',
      item('indeterminate', '<um-progress indeterminate color="primary" label="Loading..."></um-progress>')
    ),
    section('Custom value label',
      item('custom', '<um-progress value="42" color="primary" label="Downloading" value-label="42 / 100 MB" show-value-label></um-progress>')
    ),
  )
}

/* ── ProgressCircle ───────────────────────────── */

export function progressCirclePreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Values', [
      item('25%', '<um-progress-circle value="25" color="primary">25%</um-progress-circle>'),
      item('50%', '<um-progress-circle value="50" color="primary">50%</um-progress-circle>'),
      item('75%', '<um-progress-circle value="75" color="primary">75%</um-progress-circle>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-progress-circle value="70" color="${color}"></um-progress-circle>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-progress-circle value="60" color="primary" size="sm"></um-progress-circle>'),
      item('md', '<um-progress-circle value="60" color="primary" size="md"></um-progress-circle>'),
      item('lg', '<um-progress-circle value="60" color="primary" size="lg"></um-progress-circle>'),
    ].join('')),
  )
}

/* ── Toast ────────────────────────────────────── */

export function toastPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Trigger toasts', [
      `<button class="showcase__trigger" data-toast='{"title":"Saved","description":"Your changes are safe.","color":"success"}'>Success</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Heads up","description":"Something needs your attention.","color":"warning"}'>Warning</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Error","description":"Something went wrong.","color":"danger"}'>Error</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Info","description":"Just a heads up.","color":"primary"}'>Info</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Keep this notification","description":"Dismiss when finished.","duration":0}'>Persistent</button>`,
    ].join('')),
    `<um-toast-region placement="top-right"></um-toast-region>`,
  )

  const region = c.querySelector('um-toast-region') as UmToastRegion
  c.querySelectorAll<HTMLButtonElement>('[data-toast]').forEach(btn => {
    btn.addEventListener('click', () => {
      region.addToast(JSON.parse(btn.dataset.toast!) as UmToastOptions)
    })
  })
}
