import { mount, unmount } from 'svelte'
import SvelteDialogExample from './SvelteDialogExample.svelte'

export function mountSvelteDialog(
  container: HTMLElement,
  kind: 'modal' | 'drawer' | 'alert-dialog',
): () => void {
  const app = mount(SvelteDialogExample, { target: container, props: { kind } })
  return () => { void unmount(app) }
}
