'use client'

import { type KeyboardEvent, type ReactNode, type RefObject, useLayoutEffect, useRef } from 'react'
import styles from './native-dialog.module.css'

interface NativeDialogProps {
  onClose: () => void
  children: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
  className: string
  initialFocusRef?: RefObject<HTMLElement | null>
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void
}

export function NativeDialog({
  onClose,
  children,
  className,
  initialFocusRef,
  onKeyDown,
  ...label
}: NativeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Close before React detaches the element so the browser can restore the opener.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    initialFocusRef?.current?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [initialFocusRef])

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    // Keep window shortcuts (including camera controls) out of the modal stack.
    event.stopPropagation()
    if (event.nativeEvent.isComposing) return
    onKeyDown?.(event)
    if (event.key !== 'Tab' || event.defaultPrevented) return

    // Native inertness excludes the page, but Tab can still leave for browser chrome.
    const stops = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([tabindex="-1"]):enabled, a[href], input:enabled, textarea:enabled, [tabindex="0"]',
    )
    const first = stops[0]
    const last = stops[stops.length - 1]
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const destination = event.shiftKey ? last : first
      destination.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...label}
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={`${styles.modal} fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-[var(--ink-primary)] open:flex backdrop:bg-[#070b11]/65 ${className}`}
    >
      {children}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
    </dialog>
  )
}
