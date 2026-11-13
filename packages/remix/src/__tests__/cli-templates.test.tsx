import * as runtime from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import * as jsxRuntime from '@remix-run/component/jsx-runtime'
import { afterEach, expect, it, vi } from 'vitest'
import ts from 'typescript'
import registrySource from '../../../cli/src/registry.ts?raw'
const registryModule: { registry?: { name: string; files: { content: string }[] }[] } = {}
new Function('exports', ts.transpileModule(registrySource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(registryModule)
const registry = registryModule.registry!

let root: ReturnType<typeof runtime.createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })

function template<Props>(name: string) {
  const source = registry.find(entry => entry.name === name)!.files[0]!.content
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, jsxImportSource: '@remix-run/component' },
  })
  const exports: Record<string, (handle: Handle<Props>) => () => RemixNode> = {}
  const require = (id: string) => {
    if (id === '@remix-run/component') return runtime
    if (id === '@remix-run/component/jsx-runtime') return jsxRuntime
    throw new Error(`Unexpected generated dependency: ${id}`)
  }
  // Execute only our checked-in generated template, against the actual Remix runtime.
  new Function('require', 'exports', outputText)(require, exports)
  return exports[name[0]!.toUpperCase() + name.slice(1)]!
}

it('generated counter reads initial state once and the latest step on each click', () => {
  const Counter = template<{ initial?: number; step?: number }>('counter')
  const container = document.createElement('div')
  document.body.append(container)
  root = runtime.createRoot(container)
  root.render(<Counter initial={2} step={3} />)
  root.flush()
  container.querySelector<HTMLButtonElement>('[aria-label="Increase count"]')!.click()
  root.flush()
  expect(container.querySelector('output')!.textContent).toBe('5')
  root.render(<Counter initial={100} step={4} />)
  root.flush()
  container.querySelector<HTMLButtonElement>('[aria-label="Decrease count"]')!.click()
  root.flush()
  expect(container.querySelector('output')!.textContent).toBe('1')
})

it('generated toggle preserves local state and invokes the current callback', () => {
  const Toggle = template<{ defaultActive?: boolean; onToggle?: (active: boolean) => void }>('toggle')
  const first = vi.fn(), latest = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  root = runtime.createRoot(container)
  root.render(<Toggle defaultActive onToggle={first} />)
  root.flush()
  root.render(<Toggle defaultActive={false} onToggle={latest} />)
  root.flush()
  container.querySelector('button')!.click()
  root.flush()
  expect(first).not.toHaveBeenCalled()
  expect(latest).toHaveBeenCalledExactlyOnceWith(false)
  expect(container.querySelector('button')!.getAttribute('aria-pressed')).toBe('false')
})
