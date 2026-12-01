import type { CalendarState, CalendarStore } from '@taqwim/calendar-core'
import { createContext, useContext, type Accessor } from 'solid-js'

export interface HijriCalendarContextValue {
  store: CalendarStore
  state: Accessor<CalendarState>
}

const HijriCalendarContext = createContext<HijriCalendarContextValue>()

export { HijriCalendarContext }

export function useHijriCalendarContext(): HijriCalendarContextValue {
  return useContext(HijriCalendarContext)
}
