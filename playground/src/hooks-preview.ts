import {
  Announcer,
  CopyController,
  Debouncer,
  bindHotkey,
  createMediaQuery,
  observeElementSize,
  observeInteractOutside,
  reducedMotionQuery,
} from '@umstack/core'
import { section, showcase } from './showcase'

export function hooksPreview(c: HTMLElement): () => void {
  c.innerHTML = showcase(
    section('Disclosure, hotkey (Mod+K) & interact outside', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.75rem">
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
          <um-button id="hooks-toggle" variant="solid" color="primary" size="sm">Toggle command panel</um-button>
          <span style="font-size:0.875rem">Shortcut: <um-kbd keys="command">K</um-kbd> or <um-kbd keys="ctrl">K</um-kbd> (also works on Ukrainian keyboard layouts)</span>
        </div>
        <output id="hooks-disclosure-status" aria-live="polite" style="font-size:0.875rem">Panel closed.</output>
        <div id="hooks-panel" hidden style="padding:0.875rem 1rem;border-radius:10px;border:1px solid var(--um-primary, #006fee);background:var(--um-content1, #ffffff);max-inline-size:28rem">
          <strong>Quick actions</strong>
          <p style="margin:0.25rem 0 0;font-size:0.875rem">Clicking inside this panel keeps it open. Clicking anywhere outside both this panel and its toggle button closes it via <code>observeInteractOutside</code>.</p>
        </div>
      </div>
    `),
    section('Debounced value (Debouncer)', `
      <div style="inline-size:100%;max-inline-size:28rem;display:flex;flex-direction:column;gap:0.75rem">
        <div style="display:flex;gap:0.5rem;align-items:flex-end;flex-wrap:wrap">
          <um-input id="hooks-query" variant="bordered" label="Filter query (300 ms pause)" placeholder="Type fast, then pause…"></um-input>
          <um-button id="hooks-flush" variant="flat" size="sm">Flush now</um-button>
        </div>
        <div style="font-size:0.875rem;display:flex;gap:1.5rem;flex-wrap:wrap">
          <span>Immediate: <output id="hooks-immediate">—</output></span>
          <span>Debounced: <output id="hooks-debounced">—</output></span>
        </div>
      </div>
    `),
    section('Clipboard state (CopyController)', `
      <div style="inline-size:100%;max-inline-size:28rem;display:flex;flex-direction:column;gap:0.75rem">
        <div style="display:flex;gap:0.5rem;align-items:flex-end;flex-wrap:wrap">
          <um-input id="hooks-copy-input" variant="bordered" label="Invite code" value="COURSE-2026-UA"></um-input>
          <um-button id="hooks-copy-btn" variant="flat" color="primary" size="sm">Copy code</um-button>
        </div>
        <output id="hooks-copy-status" aria-live="polite" style="font-size:0.875rem">Copy state: idle</output>
      </div>
    `),
    section('Element size (observeElementSize)', `
      <div style="inline-size:100%;display:flex;flex-direction:column;gap:0.75rem">
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <um-button id="hooks-size-sm" variant="bordered" size="sm">220px</um-button>
          <um-button id="hooks-size-md" variant="bordered" size="sm">340px</um-button>
          <um-button id="hooks-size-full" variant="bordered" size="sm">100%</um-button>
        </div>
        <div id="hooks-measured" style="inline-size:220px;max-inline-size:100%;min-block-size:4.5rem;resize:both;overflow:auto;padding:0.75rem;border:1px dashed var(--um-primary, #006fee);border-radius:10px;background:var(--um-content1, #ffffff)">
          Drag the corner or pick a preset width.
        </div>
        <output id="hooks-size-status" style="font-size:0.875rem">Measured border-box: 0 × 0 px</output>
      </div>
    `),
    section('Live-region announcements (Announcer)', `
      <div style="inline-size:100%;max-inline-size:28rem;display:flex;flex-direction:column;gap:0.75rem">
        <um-input id="hooks-announce-input" variant="bordered" label="Status message" value="Course draft saved"></um-input>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <um-button id="hooks-announce-polite" variant="flat" color="primary" size="sm">Announce polite</um-button>
          <um-button id="hooks-announce-assertive" variant="flat" color="danger" size="sm">Announce assertive</um-button>
        </div>
        <output id="hooks-announce-status" style="font-size:0.875rem">No announcements sent yet.</output>
      </div>
    `),
    section('Media queries (createMediaQuery)', `
      <div style="inline-size:100%;max-inline-size:28rem">
        <um-key-value divided>
          <um-key-value-item label="prefers-reduced-motion: reduce"><output id="hooks-mq-motion">—</output></um-key-value-item>
          <um-key-value-item label="(min-width: 48rem)"><output id="hooks-mq-wide">—</output></um-key-value-item>
          <um-key-value-item label="(pointer: coarse)"><output id="hooks-mq-coarse">—</output></um-key-value-item>
        </um-key-value>
      </div>
    `),
  )

  const cleanups: (() => void)[] = []

  // 1. Disclosure + Hotkey + InteractOutside
  const toggleBtn = c.querySelector<HTMLElement>('#hooks-toggle')!
  const panel = c.querySelector<HTMLElement>('#hooks-panel')!
  const disclosureStatus = c.querySelector<HTMLOutputElement>('#hooks-disclosure-status')!
  let open = false
  const setOpen = (next: boolean, source: string) => {
    open = next
    panel.hidden = !open
    disclosureStatus.textContent = `${open ? 'Panel open' : 'Panel closed'} (${source}).`
  }
  const onToggleClick = () => setOpen(!open, 'toggle button')
  toggleBtn.addEventListener('click', onToggleClick)
  cleanups.push(() => toggleBtn.removeEventListener('click', onToggleClick))
  cleanups.push(bindHotkey('mod+k', () => setOpen(!open, 'mod+k hotkey')))
  cleanups.push(observeInteractOutside(() => [panel, toggleBtn], () => {
    if (open) setOpen(false, 'outside press')
  }))

  // 2. Debouncer
  const queryInput = c.querySelector<HTMLElement>('#hooks-query')!
  const flushBtn = c.querySelector<HTMLElement>('#hooks-flush')!
  const immediateOut = c.querySelector<HTMLOutputElement>('#hooks-immediate')!
  const debouncedOut = c.querySelector<HTMLOutputElement>('#hooks-debounced')!
  const debouncer = new Debouncer<string>(() => 300, value => {
    debouncedOut.textContent = value || '—'
  })
  const onQueryChange = (event: Event) => {
    const value = (event as CustomEvent<{ value: string }>).detail.value
    immediateOut.textContent = value || '—'
    debouncer.push(value)
  }
  const onFlush = () => debouncer.flush()
  queryInput.addEventListener('um-value-change', onQueryChange)
  flushBtn.addEventListener('click', onFlush)
  cleanups.push(() => {
    queryInput.removeEventListener('um-value-change', onQueryChange)
    flushBtn.removeEventListener('click', onFlush)
    debouncer.cancel()
  })

  // 3. CopyController
  const copyInput = c.querySelector<HTMLElement>('#hooks-copy-input')!
  const copyBtn = c.querySelector<HTMLElement>('#hooks-copy-btn')!
  const copyStatus = c.querySelector<HTMLOutputElement>('#hooks-copy-status')!
  let copyText = 'COURSE-2026-UA'
  const copyController = new CopyController({
    text: () => copyText,
    disabled: () => !copyText.trim(),
    resetDelay: () => 2000,
    onStateChange: state => {
      copyStatus.textContent = `Copy state: ${state}`
    },
  })
  const onCopyTextChange = (event: Event) => {
    copyText = (event as CustomEvent<{ value: string }>).detail.value
    copyController.sync()
  }
  const onCopyClick = () => copyController.copy()
  copyInput.addEventListener('um-value-change', onCopyTextChange)
  copyBtn.addEventListener('click', onCopyClick)
  cleanups.push(() => {
    copyInput.removeEventListener('um-value-change', onCopyTextChange)
    copyBtn.removeEventListener('click', onCopyClick)
    copyController.dispose()
  })

  // 4. observeElementSize
  const measured = c.querySelector<HTMLElement>('#hooks-measured')!
  const sizeStatus = c.querySelector<HTMLOutputElement>('#hooks-size-status')!
  cleanups.push(observeElementSize(measured, ({ width, height }) => {
    sizeStatus.textContent = `Measured border-box: ${Math.round(width)} × ${Math.round(height)} px`
  }))
  const setPreset = (id: string, width: string) => {
    const btn = c.querySelector<HTMLElement>(id)!
    const handler = () => { measured.style.inlineSize = width }
    btn.addEventListener('click', handler)
    cleanups.push(() => btn.removeEventListener('click', handler))
  }
  setPreset('#hooks-size-sm', '220px')
  setPreset('#hooks-size-md', '340px')
  setPreset('#hooks-size-full', '100%')

  // 5. Announcer
  const announceInput = c.querySelector<HTMLElement>('#hooks-announce-input')!
  const politeBtn = c.querySelector<HTMLElement>('#hooks-announce-polite')!
  const assertiveBtn = c.querySelector<HTMLElement>('#hooks-announce-assertive')!
  const announceStatus = c.querySelector<HTMLOutputElement>('#hooks-announce-status')!
  let announceText = 'Course draft saved'
  const announcer = new Announcer()
  const onAnnounceInput = (event: Event) => {
    announceText = (event as CustomEvent<{ value: string }>).detail.value
  }
  const onPolite = () => {
    announcer.announce(announceText || 'Status updated', 'polite')
    announceStatus.textContent = `Announced (polite): "${announceText || 'Status updated'}"`
  }
  const onAssertive = () => {
    announcer.announce(announceText || 'Immediate alert', 'assertive')
    announceStatus.textContent = `Announced (assertive): "${announceText || 'Immediate alert'}"`
  }
  announceInput.addEventListener('um-value-change', onAnnounceInput)
  politeBtn.addEventListener('click', onPolite)
  assertiveBtn.addEventListener('click', onAssertive)
  cleanups.push(() => {
    announceInput.removeEventListener('um-value-change', onAnnounceInput)
    politeBtn.removeEventListener('click', onPolite)
    assertiveBtn.removeEventListener('click', onAssertive)
    announcer.dispose()
  })

  // 6. Media queries
  const bindQuery = (query: string, fallback: boolean, targetId: string) => {
    const out = c.querySelector<HTMLOutputElement>(targetId)!
    cleanups.push(createMediaQuery(query, fallback).subscribe(matches => {
      out.textContent = matches ? 'true' : 'false'
    }))
  }
  bindQuery(reducedMotionQuery, true, '#hooks-mq-motion')
  bindQuery('(min-width: 48rem)', false, '#hooks-mq-wide')
  bindQuery('(pointer: coarse)', false, '#hooks-mq-coarse')

  return () => {
    for (const cleanup of cleanups) cleanup()
  }
}
