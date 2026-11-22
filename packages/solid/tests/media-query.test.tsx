import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { mediaQueryContract } from '../../core/test-support/media-query-contract.js'
import { useReducedMotion } from '../src/media-query.js'

function Example() {
  const reduced = useReducedMotion()
  return <output>{String(reduced())}</output>
}

mediaQueryContract(host => ({
  destroy: render(() => <Example />, host),
  flush,
}))
