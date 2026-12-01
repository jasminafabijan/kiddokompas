import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export type LinkDropdownItem = {
  key: string
  label: string
  to: string
}

type LinkDropdownProps = {
  label: string
  items: LinkDropdownItem[]
}

/**
 * Compact menu of real links (not a <select>), so search engines can follow every option.
 * The links stay in the page while the menu is closed.
 */
const LinkDropdown = ({ label, items }: LinkDropdownProps) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (items.length === 0) {
    return null
  }

  return (
    <details
      ref={ref}
      className="link-dropdown"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="link-dropdown-trigger">
        <span>{label}</span>
        <svg className="link-dropdown-chevron" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="link-dropdown-menu">
        {items.map((item) => (
          <Link key={item.key} to={item.to} className="search-field-option" onClick={() => setOpen(false)}>
            {item.label}
          </Link>
        ))}
      </div>
    </details>
  )
}

export default LinkDropdown
