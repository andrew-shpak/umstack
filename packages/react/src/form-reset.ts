/** Wait for browser dispatch and the native default action, including later listeners. */
export function observeFormReset(form: HTMLFormElement, reset: () => void): () => void {
  const pending = new Set<ReturnType<typeof setTimeout>>()
  const listener = (event: Event) => {
    const task = setTimeout(() => {
      pending.delete(task)
      if (!event.defaultPrevented) reset()
    }, 0)
    pending.add(task)
  }
  form.addEventListener('reset', listener)
  return () => {
    form.removeEventListener('reset', listener)
    for (const task of pending) clearTimeout(task)
    pending.clear()
  }
}
