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
  /** When set, the open menu has a search field. Every link stays in the page for crawlers. */
  searchPlaceholder?: string
  searchLabel?: string
  emptyLabel?: string
  matchesQuery?: (label: string, query: string) => boolean
}

/**
 * Compact menu of real links (not a <select>), so search engines can follow every option.
 * The links stay in the page while the menu is closed.
 */
const LinkDropdown = ({
  label,
  items,
  searchPlaceholder,
  searchLabel,
  emptyLabel,
  matchesQuery,
}: LinkDropdownProps) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDetailsElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }

    searchRef.current?.focus()
  }, [open])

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

  const visibleCount = searchPlaceholder
    ? items.filter((item) => (matchesQuery ? matchesQuery(item.label, query) : true)).length
    : items.length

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
        {searchPlaceholder ? (
          <div className="search-field-menu-search">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="search-field-menu-search-input"
              aria-label={searchLabel ?? searchPlaceholder}
            />
          </div>
        ) : null}
        <div className="link-dropdown-options">
          {searchPlaceholder && query.trim() && visibleCount === 0 ? (
            <p className="search-field-menu-empty">{emptyLabel}</p>
          ) : null}
          {items.map((item) => {
            const matches = !searchPlaceholder || !matchesQuery || matchesQuery(item.label, query)

            return (
              <Link
                key={item.key}
                to={item.to}
                className="search-field-option"
                hidden={!matches}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </details>
  )
}

export default LinkDropdown
