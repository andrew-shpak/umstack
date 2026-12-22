import { act, StrictMode, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { paginationContract } from '../../core/test-support/pagination-contract.js'
import type { PaginationTestProps } from '../../core/test-support/pagination-contract.js'
import { Pagination } from '../src/pagination.js'
import type { PaginationProps } from '../src/pagination.js'

function mapProps(props: PaginationTestProps): PaginationProps {
  const { class: className, style, ...rest } = props
  const parsedStyle: CSSProperties | undefined =
    style === 'direction: rtl' ? { direction: 'rtl' } : undefined
  return { ...rest, className, style: parsedStyle }
}

const testGlobal = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
const runAct = async (fn: () => void | Promise<void>) => {
  testGlobal.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await act(fn)
  } finally {
    delete testGlobal.IS_REACT_ACT_ENVIRONMENT
  }
}

paginationContract('React', async initial => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let current = { ...initial }

  const draw = () =>
    runAct(async () => {
      root.render(
        <StrictMode>
          <Pagination {...mapProps(current)} />
        </StrictMode>,
      )
    })

  await draw()

  return {
    container,
    flush: () => runAct(async () => {
      await Promise.resolve()
    }),
    update: async next => {
      current = { ...current, ...next }
      await draw()
    },
    destroy: () => runAct(async () => {
      root.unmount()
    }),
  }
})

it('renders custom items and summary while retaining button identity on controlled changes', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const onPageChange = vi.fn()

  function ControlledPagination() {
    const [page, setPage] = useState(2)
    return (
      <>
        <Pagination
          total={5}
          page={page}
          onPageChange={next => {
            onPageChange(next)
            setPage(next)
          }}
          renderItem={item => <strong>Chapter {item.page}</strong>}
        />
        <Pagination
          total={5}
          page={page}
          compact
          renderSummary={(current, total) => `${current} of ${total}`}
        />
      </>
    )
  }

  try {
    await runAct(async () => {
      root.render(
        <StrictMode>
          <ControlledPagination />
        </StrictMode>,
      )
    })
    const third = container.querySelector<HTMLButtonElement>('[data-control="3"]')!
    await runAct(async () => {
      third.click()
    })
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3)
    expect(container.querySelector('[aria-current="page"]')).toBe(third)
    expect(third.textContent).toBe('Chapter 3')
    expect(container.querySelector('[aria-live]')?.textContent).toBe('3 of 5')
  } finally {
    await runAct(async () => {
      root.unmount()
    })
    container.remove()
  }
})
