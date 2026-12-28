import { useRef } from 'react'

export function Help({
  id,
  label,
  text,
}: {
  id: string
  label: string
  text: string
}) {
  const tip = useRef<HTMLSpanElement>(null)
  const pinned = useRef(false)
  function show(button: HTMLButtonElement) {
    const box = tip.current!
    box.showPopover()
    const r = button.closest(".field-title")!.getBoundingClientRect()
    const left = Math.max(
      8,
      Math.min(
        button.getBoundingClientRect().left + button.offsetWidth / 2 - box.offsetWidth / 2,
        document.documentElement.clientWidth - box.offsetWidth - 8,
      ),
    )
    const top =
      r.bottom + box.offsetHeight + 8 <= window.innerHeight
        ? r.bottom
        : Math.max(8, r.top - box.offsetHeight)
    box.style.left = left + 'px'
    box.style.top = top + 'px'
  }
  return (
    <span
      className="help"
      onPointerLeave={() => {
        if (!pinned.current) tip.current?.hidePopover()
      }}
    >
      <button
        type="button"
        popoverTarget={id}
        aria-label={'Help for ' + label}
        aria-describedby={id}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') show(e.currentTarget)
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget)
        }}
        onBlur={() => tip.current?.hidePopover()}
        onClick={(e) => {
          e.preventDefault()
          if (pinned.current) tip.current?.hidePopover()
          else {
            show(e.currentTarget)
            pinned.current = true
          }
        }}
      >
        ?
      </button>
      <span
        ref={tip}
        id={id}
        role="tooltip"
        popover="auto"
        onBeforeToggle={(e) => {
          if (e.newState === 'closed') pinned.current = false
        }}
      >
        {text}
      </span>
    </span>
  )
}
