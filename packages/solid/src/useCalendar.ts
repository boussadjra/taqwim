import type { CalendarOptions, CalendarState, CalendarStore } from '@taqwim/calendar-core'
import { createCalendar } from '@taqwim/calendar-core'
import { createRenderEffect, createSignal, onCleanup, untrack, type Accessor } from 'solid-js'

export interface UseCalendarReturn {
  store: CalendarStore
  state: Accessor<CalendarState>
}

/**
 * Binds a `@taqwim/calendar-core` store to Solid's reactivity.
 *
 * `options` is an accessor so that reading props inside it registers them as
 * dependencies of the effect below — Solid props are getters, so destructuring
 * them here would freeze the calendar at its initial configuration.
 */
export function createCalendarStore(options: Accessor<CalendarOptions>): UseCalendarReturn {
  const store = createCalendar(untrack(options))
  const [state, setState] = createSignal(store.getSnapshot())

  onCleanup(
    store.subscribe(() => {
      setState(store.getSnapshot())
    }),
  )

  // Apply controlled props in the same flush as the DOM update.
  createRenderEffect(options, value => {
    store.setOptions(value)
  })

  return { store, state }
}
