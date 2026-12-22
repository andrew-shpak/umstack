import { section, showcase } from './showcase'

/* ── List (Listbox) ───────────────────────────── */

export function listPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default', `<um-listbox label="File actions" style="max-width:320px">
      <um-listbox-item value="new">New file</um-listbox-item>
      <um-listbox-item value="open">Open file</um-listbox-item>
      <um-listbox-item value="save">Save</um-listbox-item>
      <um-listbox-item value="export">Export</um-listbox-item>
    </um-listbox><output aria-live="polite">Choose an action</output>`),
    section('With sections', `<um-listbox label="Grouped actions" style="max-width:320px">
      <um-listbox-section title="Actions">
        <um-listbox-item value="edit">Edit</um-listbox-item>
        <um-listbox-item value="duplicate">Duplicate</um-listbox-item>
      </um-listbox-section>
      <um-listbox-section title="Danger">
        <um-listbox-item value="archive" disabled>Archive (locked)</um-listbox-item>
        <um-listbox-item value="delete">Delete</um-listbox-item>
      </um-listbox-section>
    </um-listbox><output aria-live="polite">Choose an action</output>`),
    section('Single selection', `<um-listbox label="Single choice" selection-mode="single" disallow-empty-selection style="max-width:320px">
      <um-listbox-item value="a" selected>Option A</um-listbox-item>
      <um-listbox-item value="b">Option B</um-listbox-item>
      <um-listbox-item value="c">Option C</um-listbox-item>
    </um-listbox><output aria-live="polite">Selected: a</output>`),
    section('Multiple selection', `<um-listbox label="Fruit selection" selection-mode="multiple" style="max-width:320px">
      <um-listbox-item value="apple" selected>Apple</um-listbox-item>
      <um-listbox-item value="banana" selected>Banana</um-listbox-item>
      <um-listbox-item value="cherry" disabled>Cherry</um-listbox-item>
      <um-listbox-item value="date">Date</um-listbox-item>
    </um-listbox><output aria-live="polite">Selected: apple, banana</output>`),
    section('Horizontal', `<um-listbox label="Horizontal choices" orientation="horizontal" selection-mode="single" default-selected-keys='["center"]'>
      <um-listbox-item value="left">Left</um-listbox-item>
      <um-listbox-item value="center">Center</um-listbox-item>
      <um-listbox-item value="right">Right</um-listbox-item>
    </um-listbox><output aria-live="polite">Selected: center</output>`),
  )
  bindCollectionPreview(c)
}

export function menuPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Actions', `<um-menu label="Document actions" close-on-select="false" style="max-width:320px">
      <um-menu-section title="File">
        <um-menu-item value="new" text-value="New file"><span class="menu-item-content">New file</span><span class="menu-item-shortcut">⌘N</span></um-menu-item>
        <um-menu-item value="copy">Copy link</um-menu-item>
        <um-menu-item value="archive" disabled>Archive (locked)</um-menu-item>
      </um-menu-section>
      <um-menu-divider></um-menu-divider>
      <um-menu-section title="Danger"><um-menu-item value="delete" danger>Delete</um-menu-item></um-menu-section>
    </um-menu><output aria-live="polite">Choose an action</output>`),
    section('Single selection', `<um-menu label="Sort order" selection-mode="single" disallow-empty-selection close-on-select="false" default-selected-keys='["name"]'>
      <um-menu-item value="name">Name</um-menu-item><um-menu-item value="date">Date</um-menu-item><um-menu-item value="size">Size</um-menu-item>
    </um-menu><output aria-live="polite">Selected: name</output>`),
    section('Multiple selection', `<um-menu label="Text formatting" selection-mode="multiple" close-on-select="false">
      <um-menu-item value="bold">Bold</um-menu-item><um-menu-item value="italic">Italic</um-menu-item><um-menu-item value="underline">Underline</um-menu-item>
    </um-menu><output aria-live="polite">Selected: none</output>`),
    section('Close requests', `<um-menu label="Dismissable actions">
      <um-menu-item value="save">Save</um-menu-item><um-menu-item value="cancel">Cancel</um-menu-item>
    </um-menu><output aria-live="polite">Choose an action or press Escape</output>`),
  )
  bindCollectionPreview(c)
  c.querySelector('um-menu[label="Dismissable actions"]')!.addEventListener('um-close', event => {
    const { reason } = (event as CustomEvent<{ reason: string }>).detail
    c.querySelectorAll('output')[3]!.textContent = `Close requested: ${reason}`
  })
}

function bindCollectionPreview(c: HTMLElement) {
  for (const collection of c.querySelectorAll('um-listbox, um-menu')) {
    const output = collection.closest('.showcase__section')!.querySelector('output')!
    collection.addEventListener('um-selection-change', event => {
      const { selectedKeys } = (event as CustomEvent<{ selectedKeys: string[] }>).detail
      output.textContent = `Selected: ${selectedKeys.join(', ') || 'none'}`
    })
    collection.addEventListener('um-action', event => {
      if (collection.hasAttribute('selection-mode')) return
      output.textContent = `Action: ${(event as CustomEvent<{ key: string }>).detail.key}`
    })
  }
}
