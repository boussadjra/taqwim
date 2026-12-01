import {
  DEFAULT_GREGORIAN_FORMAT_OPTIONS,
  formatDatePickerValues,
  parseDatePickerDraft,
  type DatePickerInputDisplay,
} from '@taqwim/calendar-core'
import type { HijriDateObject } from '@taqwim/core'
import type { JSX } from '@solidjs/web'
import { createMemo, createSignal, createUniqueId, flush, omit, onSettled, Show, untrack } from 'solid-js'
import { HijriCalendar, type HijriCalendarProps } from './HijriCalendar'

export interface HijriDatePickerProps extends Omit<HijriCalendarProps, 'value' | 'onValueChange' | 'multiple'> {
  /** Controlled selection. */
  value?: HijriDateObject
  onValueChange?: (value: HijriDateObject | undefined) => void
  /** Pattern used for the input's Hijri text, e.g. `'iD iMMMM iYYYY'`. @default 'iYYYY-iMM-iDD' */
  format?: string
  /** `Intl.DateTimeFormatOptions` for Gregorian input text. @default ISO-like `YYYY-MM-DD` */
  gregorianFormat?: Intl.DateTimeFormatOptions
  /** Which representation appears in the input. @default 'hijri' */
  inputDisplay?: DatePickerInputDisplay
  /** Placeholder text for the empty input. */
  inputPlaceholder?: string
  /** Accessible label for the input. @default 'Hijri date' */
  label?: string
  /** Let the user type a date as well as pick one. @default true */
  editable?: boolean
  /**
   * Replaces the trigger input entirely. Date text and `isOpen` are reactive
   * getters: read them inside JSX. Destructuring captures their current values.
   */
  renderTrigger?: (props: {
    value: string
    hijriValue: string
    gregorianValue: string
    open: () => void
    isOpen: boolean
  }) => JSX.Element
}

export function HijriDatePicker(props: HijriDatePickerProps): JSX.Element {
  const calendarProps = omit(
    props,
    'value',
    'defaultValue',
    'onValueChange',
    'format',
    'gregorianFormat',
    'inputDisplay',
    'inputPlaceholder',
    'label',
    'editable',
    'renderTrigger',
  )

  const format = () => props.format ?? 'iYYYY-iMM-iDD'
  const gregorianFormat = () => props.gregorianFormat ?? DEFAULT_GREGORIAN_FORMAT_OPTIONS
  const inputDisplay = () => props.inputDisplay ?? 'hijri'
  const label = () => props.label ?? 'Hijri date'
  const editable = () => props.editable ?? true

  const [uncontrolled, setUncontrolled] = createSignal<HijriDateObject | undefined>(
    untrack(() => (Array.isArray(props.defaultValue) ? props.defaultValue[0] : props.defaultValue)),
  )
  const selected = () => (props.value !== undefined ? props.value : uncontrolled())

  const [isOpen, setIsOpen] = createSignal(false)
  const popoverId = createUniqueId()

  const formatOptions = createMemo(() => ({
    hijriFormat: format(),
    gregorianFormat: gregorianFormat(),
    locale: calendarProps.locale ?? 'en',
    gregorianLocale: calendarProps.gregorianLocale ?? calendarProps.locale ?? 'en',
    inputDisplay: inputDisplay(),
    calendarSystem: calendarProps.calendarSystem,
  }))

  const formatted = createMemo(() => formatDatePickerValues(selected(), formatOptions()))

  // The draft follows the selection until the user edits the input.
  const [draft, setDraft] = createSignal(() => formatted().value)

  let container: HTMLDivElement | undefined
  let triggerElement: HTMLElement | undefined
  let restoringFocus = false

  /*
   * A month page unmounts the focused day cell, which fires `focusout` with
   * `relatedTarget === null`. Closing on that made prev/next dismiss the
   * popover before the new month could be seen. Close only when focus actually
   * moved to a node outside the picker; clicks on the page are handled below.
   */
  function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (next && !container?.contains(next)) setIsOpen(false)
  }

  function onDocumentPointerDown(event: PointerEvent) {
    if (!isOpen()) return
    if (container?.contains(event.target as Node)) return
    setIsOpen(false)
  }

  onSettled(() => {
    document.addEventListener('pointerdown', onDocumentPointerDown, true)
    return () => document.removeEventListener('pointerdown', onDocumentPointerDown, true)
  })

  function commit(next: HijriDateObject | undefined) {
    if (props.value === undefined) setUncontrolled(next)
    props.onValueChange?.(next)
  }

  function open() {
    if (calendarProps.disabled || restoringFocus) return
    const active = document.activeElement
    if (active instanceof HTMLElement && container?.contains(active)) triggerElement = active
    setIsOpen(true)
  }

  function openAndFocus() {
    if (calendarProps.disabled) return
    open()
    // Mount the dialog before moving focus into its calendar.
    flush()
    container?.querySelector<HTMLElement>('[data-taqwim-calendar-cell-trigger][tabindex="0"]')?.focus()
  }

  function close(restoreFocus = false) {
    setIsOpen(false)
    if (!restoreFocus) return
    restoringFocus = true
    const trigger = container?.querySelector<HTMLElement>('.taqwim-datepicker-input') ?? triggerElement
    trigger?.focus()
    restoringFocus = false
  }

  function commitDraft() {
    const parsed = parseDatePickerDraft(draft(), inputDisplay(), calendarProps.calendarSystem, {
      ...calendarProps,
      editable: editable(),
    })
    if (parsed === 'empty') {
      commit(undefined)
      return
    }

    if (parsed) {
      commit(parsed)
    } else {
      // Unparseable input reverts rather than silently clearing the selection.
      setDraft(formatted().value)
    }
  }

  return (
    <div
      ref={element => (container = element)}
      class="taqwim-datepicker"
      data-taqwim-theme={calendarProps.theme ?? 'default'}
      data-open={isOpen() ? '' : undefined}
      onFocusOut={onFocusOut}
      onKeyDown={event => {
        if (event.key === 'Escape' && isOpen()) {
          event.preventDefault()
          close(true)
        }
      }}
    >
      {props.renderTrigger ? (
        // Keep the trigger node mounted while its fine-grained bindings update.
        // Rebuilding it on open would leave focus restoration pointing at a detached node.
        untrack(() =>
          props.renderTrigger!({
            get value() {
              return formatted().value
            },
            get hijriValue() {
              return formatted().hijriValue
            },
            get gregorianValue() {
              return formatted().gregorianValue
            },
            open: openAndFocus,
            get isOpen() {
              return isOpen()
            },
          }),
        )
      ) : (
        <input
          class="taqwim-datepicker-input"
          type="text"
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={isOpen() ? 'true' : 'false'}
          aria-controls={isOpen() ? popoverId : undefined}
          aria-label={label()}
          placeholder={props.inputPlaceholder ?? format()}
          readonly={!editable() || calendarProps.readonly || inputDisplay() === 'both'}
          disabled={calendarProps.disabled}
          value={draft()}
          onInput={event => setDraft(event.currentTarget.value)}
          onFocus={open}
          onClick={open}
          onChange={commitDraft}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commitDraft()
            } else if (event.key === 'ArrowDown') {
              event.preventDefault()
              openAndFocus()
            }
          }}
        />
      )}

      <Show when={isOpen()}>
        <div id={popoverId} class="taqwim-datepicker-popover" role="dialog" tabindex={-1} aria-label={label()}>
          <HijriCalendar
            {...calendarProps}
            value={selected()}
            initialFocus={false}
            onValueChange={next => {
              commit(Array.isArray(next) ? next[0] : next)
              close(true)
            }}
          />
        </div>
      </Show>
    </div>
  )
}
