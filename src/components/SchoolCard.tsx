import { Link, useLocation } from 'react-router-dom'
import { formatSchoolLocationLabel, getSchoolName, type School } from '../data/schools'
import { schoolAgeLabel } from '../i18n/helpers'
import { useI18n } from '../i18n/useI18n'

/** Card image width: full screen on phones, at most ~400 px in the grid (see .school-card-image-wrap). */
const CARD_IMAGE_SIZES = '(max-width: 639px) 100vw, 400px'

const LocationIcon = () => (
  <svg
    aria-hidden="true"
    className="school-card-meta-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

const UsersIcon = () => (
  <svg
    aria-hidden="true"
    className="school-card-meta-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

interface SchoolCardProps {
  school: School
  categoryLabel?: string
  categoryLabels?: string[]
  categoryContext?: string
}

const SchoolCard = ({ school, categoryLabel, categoryLabels, categoryContext }: SchoolCardProps) => {
  const location = useLocation()
  const { lang, path } = useI18n()
  const schoolHref = path.school(school.slug, categoryContext)
  const from = `${location.pathname}${location.search}${location.hash}`

  const locationLabel = formatSchoolLocationLabel(school, lang)
  const labels = categoryLabels ?? (categoryLabel ? [categoryLabel] : [])

  return (
    <Link to={schoolHref} state={{ from }} className="school-card">
      <div className="school-card-image-wrap">
        {labels.length > 0 && (
          <span className="school-card-category-tags">
            {labels.map((label) => (
              <span key={label} className="school-card-category-tag">
                {label}
              </span>
            ))}
          </span>
        )}
        <picture>
          <source srcSet={school.image.webpSrcSet} sizes={CARD_IMAGE_SIZES} type="image/webp" />
          <img
            src={school.image.src}
            alt={getSchoolName(school, lang, categoryContext)}
            loading="lazy"
            decoding="async"
            width={288}
            height={180}
            className="school-card-image"
          />
        </picture>
      </div>

      <div className="school-card-body">
        <h3 className="school-card-title">{getSchoolName(school, lang, categoryContext)}</h3>

        <ul className="school-card-meta">
          <li className="school-card-meta-item">
            <LocationIcon />
            <span>{locationLabel}</span>
          </li>
          <li className="school-card-meta-item">
            <UsersIcon />
            <span>{schoolAgeLabel(school, lang, false, categoryContext)}</span>
          </li>
        </ul>
      </div>
    </Link>
  )
}

export default SchoolCard
