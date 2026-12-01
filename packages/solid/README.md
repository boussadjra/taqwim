# @taqwim/solid

Headless Solid components for Hijri calendars. No styles, no markup opinions — just behaviour, accessibility and the `data-*` attributes to hang a design on.

Want something that already looks like a calendar? Use [`@taqwim/solid-styled`](../solid-styled).

## Install

```sh
pnpm add @taqwim/solid solid-js@^2.0.4 @solidjs/web@^2.0.4
```

Use Solid 2 with the `@solidjs/vite-plugin` compiler and set `jsxImportSource` to `@solidjs/web`. For Solid 1, use Taqwim 1.

## Use

```tsx
import {
  HijriCalendarCell,
  HijriCalendarCellTrigger,
  HijriCalendarGrid,
  HijriCalendarGridBody,
  HijriCalendarGridHead,
  HijriCalendarGridRow,
  HijriCalendarHeadCell,
  HijriCalendarHeader,
  HijriCalendarHeading,
  HijriCalendarNext,
  HijriCalendarPrev,
  HijriCalendarRoot,
} from '@taqwim/solid'
import { createSignal, For } from 'solid-js'

export function Calendar() {
  const [value, setValue] = createSignal()

  return (
    <HijriCalendarRoot value={value()} onValueChange={setValue} initialFocus>
      {({ months, weekDays }) => (
        <>
          <HijriCalendarHeader>
            <HijriCalendarPrev>←</HijriCalendarPrev>
            <HijriCalendarHeading />
            <HijriCalendarNext>→</HijriCalendarNext>
          </HijriCalendarHeader>

          <For each={months} keyed={false}>
            {month => (
              <HijriCalendarGrid month={month()}>
                <HijriCalendarGridHead>
                  <HijriCalendarGridRow>
                    <For each={weekDays}>{day => <HijriCalendarHeadCell>{day}</HijriCalendarHeadCell>}</For>
                  </HijriCalendarGridRow>
                </HijriCalendarGridHead>

                <HijriCalendarGridBody>
                  <For each={month().weeks} keyed={false}>
                    {week => (
                      <HijriCalendarGridRow>
                        <For each={week()} keyed={false}>
                          {day => (
                            <HijriCalendarCell day={day()}>
                              <HijriCalendarCellTrigger day={day()} />
                            </HijriCalendarCell>
                          )}
                        </For>
                      </HijriCalendarGridRow>
                    )}
                  </For>
                </HijriCalendarGridBody>
              </HijriCalendarGrid>
            )}
          </For>
        </>
      )}
    </HijriCalendarRoot>
  )
}
```

Use `Index` rather than `For` for the grid. The store rebuilds its arrays on every snapshot and `For` keys by reference, so it would throw away and recreate every cell on each change.

## How it works

All behaviour lives in [`@taqwim/calendar-core`](../calendar-core), a framework-free state machine. `HijriCalendarRoot` mirrors the store's snapshot into a signal and shares it through Solid context; every part spreads attributes the store computed.

That is why the Vue, React, Svelte and Angular adapters behave identically: one implementation of grid layout, selection, paging and keyboard navigation, and one set of emitted attributes.

Drop to the store directly with `createCalendarStore`:

```ts
import { createCalendarStore } from '@taqwim/solid'

const { store, state } = createCalendarStore(() => ({ locale: 'ar', dir: 'rtl' }))
```

The accessor is a function so that reading props inside it registers them as dependencies — Solid props are getters, and destructuring would freeze the calendar at its initial configuration.

The package ships uncompiled JSX under the `solid` export condition so your compiler can target DOM or SSR; `dist/index.js` is a DOM-compiled fallback for bundlers that ignore the condition.

## Props

The same names every adapter uses: `defaultValue` · `value` · `onValueChange` · `defaultPlaceholder` · `placeholder` · `onPlaceholderChange` · `calendarSystem` · `weekStartsOn` · `weekdayFormat` · `numberOfMonths` · `pagedNavigation` · `fixedWeeks` · `multiple` · `preventDeselect` · `minValue` · `maxValue` · `isDateDisabled` · `isDateUnavailable` · `disableDaysOutsideCurrentView` · `disabled` · `readonly` · `locale` · `dir` · `initialFocus` · `nextPage` · `prevPage` · `calendarLabel`.

`calendarSystem` defaults to Umm al-Qura and accepts an imported Civil or TBLA
strategy. [Compare the systems](https://taqwim.vercel.app/guide/calendar-systems/)
before changing it; Hijri fields do not identify an absolute day without their system.

`minValue`/`maxValue` disable the out-of-range days themselves, not only the paging buttons, and the matchers are enforced for keyboard selection as well as clicks.

Full reference: [Calendar options](https://taqwim.vercel.app/reference/options/).

## Keyboard

| Key                           |                                                  |
| ----------------------------- | ------------------------------------------------ |
| `←` `→`                       | Previous / next day — mirrored under `dir="rtl"` |
| `↑` `↓`                       | Previous / next week                             |
| `Home` `End`                  | First / last day of the week                     |
| `PageUp` `PageDown`           | Previous / next month                            |
| `Shift` + `PageUp`/`PageDown` | Previous / next year                             |
| `Enter` `Space`               | Select the focused day                           |

A roving tabindex keeps exactly one cell in the tab order, so `Tab` enters and leaves the grid rather than walking 42 buttons.

## Attributes to style against

Root `[data-taqwim-calendar]`, with `data-disabled`, `data-readonly`, `data-invalid`.
Cell trigger `[data-taqwim-calendar-cell-trigger]`, with `data-selected`, `data-today`, `data-outside-month`, `data-disabled`, `data-unavailable`, `data-focused`, `data-value` (`iYYYY-iMM-iDD`).

[`@taqwim/themes`](../themes) is a ready-made stylesheet over exactly these.

## License

MIT
