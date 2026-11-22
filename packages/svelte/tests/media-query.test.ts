import { mount, tick, unmount } from 'svelte'
import { mediaQueryContract } from '../../core/test-support/media-query-contract.js'
import Example from './MediaQueryExample.svelte'

mediaQueryContract(host => {
  const app = mount(Example, { target: host })
  return { flush: tick, destroy: () => unmount(app) }
})
