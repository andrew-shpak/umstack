import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { dateCollectionContract } from '../../../core/test-support/date-collection-contract.js'
import type { ContractComponents } from '../../../core/test-support/date-collection-contract.js'
import { Calendar } from '../calendar.js'
import { DateInput } from '../date-input.js'
import { MultiAutocomplete } from '../multi-autocomplete.js'

function view(kind: keyof ContractComponents, props: ContractComponents[keyof ContractComponents]): RemixNode {
  if (kind === 'calendar') return <Calendar {...props as ContractComponents['calendar']} />
  if (kind === 'multi-autocomplete') return <MultiAutocomplete {...props as ContractComponents['multi-autocomplete']} />
  const { clearable, ...field } = props as ContractComponents['date-input']
  return <DateInput {...field} setup={{ clearable }} />
}

dateCollectionContract('Remix', (host, kind, initial) => {
  const root = createRoot(host)
  const render = (props: ContractComponents[typeof kind]) => {
    root.render(<form>{view(kind, props)}</form>)
    root.flush()
  }
  render(initial)
  return {
    update: render,
    flush: async () => { await Promise.resolve(); root.flush() },
    destroy: () => root.dispose(),
  }
})
