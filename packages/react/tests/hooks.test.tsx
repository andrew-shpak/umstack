import { act, StrictMode, useRef, useState } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { hooksContract } from '../../core/test-support/hooks-contract.js'
import {
  useAnnouncer,
  useCopy,
  useDebouncedValue,
  useDisclosure,
  useElementSize,
  useHotkey,
  useInteractOutside,
} from '../src/hooks.js'

const testGlobal = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
const runAct = async (fn: () => void | Promise<void>) => {
  testGlobal.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await act(fn)
  } finally {
    delete testGlobal.IS_REACT_ACT_ENVIRONMENT
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

function HooksDemo() {
  const disclosure = useDisclosure()
  const panelRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query, 200)
  const copy = useCopy('course-42')
  const { ref: measureRef, width, height } = useElementSize<HTMLDivElement>()
  const { announce } = useAnnouncer()

  useInteractOutside([panelRef, toggleRef], disclosure.close, { disabled: !disclosure.isOpen })
  useHotkey('mod+k', () => disclosure.open())

  return (
    <div>
      <button ref={toggleRef} type="button" data-hook="toggle" onClick={disclosure.toggle}>
        Toggle
      </button>
      <output data-hook="open">{String(disclosure.isOpen)}</output>
      <div ref={panelRef} data-hook="panel">
        Panel
      </div>
      <input
        data-hook="query"
        value={query}
        onChange={() => {}}
        onInput={event => setQuery(event.currentTarget.value)}
      />
      <output data-hook="debounced">{debounced}</output>
      <button type="button" data-hook="copy" onClick={copy.copy}>
        Copy
      </button>
      <output data-hook="copy-state">{copy.state}</output>
      <div ref={measureRef} data-hook="measured" />
      <output data-hook="size">{`${width}x${height}`}</output>
      <button type="button" data-hook="announce" onClick={() => announce('Saved')}>
        Announce
      </button>
    </div>
  )
}

hooksContract('React', async host => {
  const root = createRoot(host)
  await runAct(async () => {
    root.render(
      <StrictMode>
        <HooksDemo />
      </StrictMode>,
    )
  })
  return {
    flush: () => runAct(async () => {
      await Promise.resolve()
    }),
    destroy: () => runAct(async () => {
      root.unmount()
    }),
  }
})

it('uses latest callbacks in useHotkey and useInteractOutside without resubscribing', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const addSpy = vi.spyOn(document, 'addEventListener')
  const removeSpy = vi.spyOn(document, 'removeEventListener')
  const hotkeyCalls: number[] = []
  const outsideCalls: number[] = []

  function ListenerOwner({ version }: { version: number }) {
    const boxRef = useRef<HTMLDivElement>(null)
    useHotkey('mod+k', () => {
      hotkeyCalls.push(version)
    })
    useInteractOutside([boxRef], () => {
      outsideCalls.push(version)
    })
    return <div ref={boxRef}>Box</div>
  }

  try {
    await runAct(async () => {
      root.render(<ListenerOwner version={1} />)
    })
    const initialAdds = addSpy.mock.calls.length
    const initialRemoves = removeSpy.mock.calls.length

    await runAct(async () => {
      root.render(<ListenerOwner version={2} />)
    })
    expect(addSpy.mock.calls.length).toBe(initialAdds)
    expect(removeSpy.mock.calls.length).toBe(initialRemoves)

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true }),
    )
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }))
    document.body.dispatchEvent(new Event('pointerup', { bubbles: true, composed: true }))
    expect(hotkeyCalls).toEqual([2])
    expect(outsideCalls).toEqual([2])
  } finally {
    await runAct(async () => {
      root.unmount()
    })
    addSpy.mockRestore()
    removeSpy.mockRestore()
    host.remove()
  }
})

it('renders on the server and hydrates all hooks without mismatch or warnings', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const onRecoverableError = vi.fn()
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  let root: ReturnType<typeof hydrateRoot> | undefined

  try {
    host.innerHTML = renderToString(<HooksDemo />)
    expect(host.querySelector('[data-hook="open"]')?.textContent).toBe('false')
    expect(host.querySelector('[data-hook="size"]')?.textContent).toBe('0x0')
    expect(host.querySelector('[data-hook="copy-state"]')?.textContent).toBe('idle')
    expect(errorSpy).not.toHaveBeenCalled()

    await runAct(async () => {
      root = hydrateRoot(
        host,
        <StrictMode>
          <HooksDemo />
        </StrictMode>,
        { onRecoverableError },
      )
    })
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(errorSpy).not.toHaveBeenCalled()
  } finally {
    await runAct(async () => {
      root?.unmount()
    })
    errorSpy.mockRestore()
    host.remove()
  }
})
