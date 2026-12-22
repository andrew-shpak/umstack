import { createApp, h, nextTick, ref, type VNode } from 'vue'
import { afterEach, expect, it } from 'vitest'
import TableBody from '../src/TableBody.vue'
import TableCell from '../src/TableCell.vue'
import TableColumn from '../src/TableColumn.vue'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(render: () => VNode) {
  const container = document.createElement('table')
  document.body.append(container)
  const app = createApp({ render })
  app.mount(container)
  cleanup = () => app.unmount()
  return container
}

it('shows the empty table content while the default slot renders no rows', async () => {
  const names = ref<string[]>([])
  const container = mount(() => h(TableBody, { colSpan: 2 }, {
    default: () => names.value.map(name => h('tr', { key: name }, h('td', name))),
    empty: () => 'No users',
  }))
  const empty = container.querySelector<HTMLTableCellElement>('.table-empty')
  expect([empty?.textContent, empty?.colSpan]).toEqual(['No users', 2])
  names.value = ['Olena']
  await nextTick()
  expect(container.querySelector('.table-empty')).toBeNull()
  expect(container.querySelectorAll('tbody tr')).toHaveLength(1)
})

it('spans table cells and headers over the requested columns', () => {
  const row = mount(() => h('tr', [h(TableColumn, { colSpan: 3 }), h(TableCell, { colSpan: 2 })]))
  expect([...row.querySelectorAll<HTMLTableCellElement>('th, td')].map(cell => cell.colSpan)).toEqual([3, 2])
})
