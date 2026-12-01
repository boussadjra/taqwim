import { configure } from '@solidjs/testing-library'
import { flush } from 'solid-js'

// Match the browser's microtask flush before asserting after a synthetic event.
configure({
  eventWrapper: dispatch => {
    const result = dispatch()
    flush()
    return result
  },
})
