import { useEffect, useRef, useState } from 'react'
import { categories, getCategoryName } from '../data/categories'
import type { City } from '../data/cities'
import { getCategoryCitySchools } from '../data/schools'
import { useI18n } from '../i18n/useI18n'

type CityActivityLinksProps = {
  city: City
  selected: string[]
  onChange: (activities: string[]) => void
}

/** Activities in this city. Search and checkboxes filter the schools on the page. */
const CityActivityLinks = ({ city, selected, onChange }: CityActivityLinksProps) => {
  const { lang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const options = categories
    .filter((category) => getCategoryCitySchools(category.id, city.name).length > 0)
    .map((category) => ({
      key: category.id,
      label: getCategoryName(category, lang),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang === 'en' ? 'en' : 'sr'))

  const normalizedQuery = query.trim().toLocaleLowerCase(lang)
  const filtered = options.filter((option) =>
    option.label.toLocaleLowerCase(lang).includes(normalizedQuery)
  )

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
      if (!rootRef.current?.contains(event.target as Node)) {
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

  if (options.length === 0) {
    return null
  }

  const label =
    selected.length === 0
      ? t('city.chooseActivity')
      : selected
          .map((id) => options.find((option) => option.key === id)?.label ?? id)
          .join(', ')

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
  }

  const selectFiltered = () => {
    onChange([...new Set([...selected, ...filtered.map((option) => option.key)])])
  }

  return (
    <div ref={rootRef} className={`link-dropdown${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="link-dropdown-trigger"
        aria-expanded={open}
        aria-controls="city-activity-menu"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="link-dropdown-trigger-label">{label}</span>
        <svg className="link-dropdown-chevron" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M5 7.5 10 12.5 15 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open ? (
        <div id="city-activity-menu" className="link-dropdown-menu">
          <div className="search-field-menu-search">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('filters.activitySearch')}
              className="search-field-menu-search-input"
              aria-label={t('filters.activitySearch')}
            />
          </div>
          <button
            type="button"
            className="search-field-option search-field-option-text search-field-option-bulk"
            onClick={selected.length > 0 ? () => onChange([]) : selectFiltered}
          >
            {selected.length > 0 ? t('filters.clearAll') : t('filters.selectAll')}
          </button>
          <div className="link-dropdown-options">
            {filtered.length > 0 ? (
              filtered.map((option) => (
                <label key={option.key} className="search-field-option">
                  <input
                    type="checkbox"
                    className="search-field-checkbox"
                    checked={selected.includes(option.key)}
                    onChange={() => toggle(option.key)}
                  />
                  <span>{option.label}</span>
                </label>
              ))
            ) : (
              <p className="search-field-menu-empty">{t('filters.noResults')}</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default CityActivityLinks
