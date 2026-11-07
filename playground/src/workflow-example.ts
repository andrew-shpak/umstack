/** A composed example using the same bordered fields and action tones as UMSystem forms. */
export function workflowPreview(container: HTMLElement) {
  container.innerHTML = `
    <section data-testid="course-workshop" data-theme="light" style="width:100%;min-width:0;padding:1rem;box-sizing:border-box;background:var(--um-background);color:var(--um-foreground);border-radius:var(--um-radius-large)">
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem">
        <um-button data-action="theme" color="default" variant="bordered" size="sm">Switch theme</um-button>
        <um-button data-action="highlight" color="secondary" variant="flat" size="sm">Highlight fields</um-button>
      </div>
      <um-card shadow="sm">
        <um-card-header><div><h3 style="margin:0">Course setup</h3><p style="margin:.25rem 0 0;color:var(--um-foreground-600)">Edit, preview and save a course with shared form components.</p></div></um-card-header>
        <um-card-body>
          <um-tabs variant="solid" color="secondary" default-selected-key="details" full-width>
            <um-tab-list><um-tab tab-id="details">Details</um-tab><um-tab tab-id="preview">Preview</um-tab></um-tab-list>
            <um-tab-panel tab-id="details">
              <form style="display:grid;gap:1rem;padding-top:1rem">
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem;min-width:0">
                  <um-input name="courseName" label="Course name" value="Introduction to Programming" required variant="bordered" label-placement="inside" description="The name students see in the course catalogue."></um-input>
                  <um-number-input name="credits" label="Credits" value="3" min="0.5" max="30" step="0.5" variant="bordered" label-placement="inside" description="Use half-credit increments."></um-number-input>
                </div>
                <um-switch name="published" value="yes" color="success">Publish course</um-switch>
                <div style="display:flex;gap:.5rem;flex-wrap:wrap">
                  <um-button type="submit" color="primary" variant="flat" radius="sm">Save course</um-button>
                  <um-button type="reset" color="danger" variant="flat" radius="sm">Reset form</um-button>
                </div>
              </form>
            </um-tab-panel>
            <um-tab-panel tab-id="preview" hidden>
              <div style="display:grid;gap:.75rem;padding-top:1rem">
                <um-chip color="secondary" variant="flat">Course preview</um-chip>
                <p data-testid="course-preview" style="margin:0;overflow-wrap:anywhere"></p>
              </div>
            </um-tab-panel>
          </um-tabs>
        </um-card-body>
        <um-card-footer><output data-testid="course-result" aria-live="polite" style="overflow-wrap:anywhere">No changes saved.</output></um-card-footer>
      </um-card>
    </section>`

  const host = container.querySelector<HTMLElement>('[data-testid="course-workshop"]')!
  const form = host.querySelector('form')!
  const result = host.querySelector<HTMLOutputElement>('output')!
  const preview = host.querySelector<HTMLElement>('[data-testid="course-preview"]')!
  const summarize = () => {
    const data = new FormData(form)
    return `${data.get('courseName')} · ${data.get('credits')} credits · ${data.has('published') ? 'published' : 'draft'}`
  }
  const refresh = () => { preview.textContent = summarize() }
  form.addEventListener('input', refresh)
  form.addEventListener('change', refresh)
  form.addEventListener('submit', event => {
    event.preventDefault()
    result.textContent = `Saved ${summarize()}`
    refresh()
  })
  form.addEventListener('reset', () => {
    // Native reset happens after the event; read restored inputs in the next microtask.
    queueMicrotask(() => {
      result.textContent = 'Form reset to its initial values.'
      refresh()
    })
  })
  host.querySelector('[data-action="theme"]')!.addEventListener('click', () => {
    host.dataset.theme = host.dataset.theme === 'dark' ? 'light' : 'dark'
  })
  host.querySelector('[data-action="highlight"]')!.addEventListener('click', () => {
    for (const field of form.querySelectorAll('um-input, um-number-input')) {
      field.setAttribute('color', field.getAttribute('color') === 'secondary' ? 'primary' : 'secondary')
    }
  })
  refresh()
}
