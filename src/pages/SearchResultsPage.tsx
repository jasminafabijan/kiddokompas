import { Navigate, useSearchParams } from 'react-router-dom'
import BackLink from '../components/BackLink'
import CategoryCityLinks from '../components/CategoryCityLinks'
import Navbar from '../components/Navbar'
import SchoolCard from '../components/SchoolCard'
import { getCategoryBySlug, getCategoryNameBySlug } from '../data/categories'
import {
  filterSchools,
  formatSchoolCategoryNames,
  forCatalogCards,
  categoryIdForSchoolLink,
  type School,
  type SchoolFilters,
} from '../data/schools'
import { formatEmptyFilterMessage, formatSearchSubtitle } from '../i18n/formatters'
import type { Lang } from '../i18n/types'
import { useI18n } from '../i18n/useI18n'
import {
  getCategoryCityPathForFilters,
  getFiltersFromSearchParams,
  stashHomeFilters,
  type HomeLocationState,
} from '../utils/searchFilters'

const getSchoolCategoryLabel = (school: School, filters: SchoolFilters, lang: Lang) => {
  // One selected activity is already clear from the filter — no tag needed.
  if (filters.activities.length === 1) {
    return undefined
  }

  if (filters.activities.length === 0) {
    return formatSchoolCategoryNames(school, lang)
  }

  // Multiple activities selected — show which of them apply to this school.
  return filters.activities
    .filter((activity) => school.categorySlugs.includes(activity))
    .map((slug) => getCategoryNameBySlug(slug, lang))
    .join(', ')
}

const SearchResultsPage = () => {
  const [searchParams] = useSearchParams()
  const { lang, path, t } = useI18n()
  const filters = getFiltersFromSearchParams(searchParams)
  const results = forCatalogCards(filterSchools(filters), filters.city)
  const backState: HomeLocationState = { filters }
  const emptyMessage = formatEmptyFilterMessage(filters, lang)
  const categoryCityPath = getCategoryCityPathForFilters(filters, lang)
  const onlyActivity =
    filters.activities.length === 1 &&
    !filters.city &&
    filters.age == null &&
    filters.partsOfCity.length === 0
  const onlyActivityCategory = onlyActivity ? getCategoryBySlug(filters.activities[0]) : undefined

  if (categoryCityPath) {
    return <Navigate to={categoryCityPath} replace state={backState} />
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BackLink
          to={path.home}
          state={backState}
          className="category-page-back"
          onClick={() => stashHomeFilters(filters)}
        >
          ← {t('search.back')}
        </BackLink>

        <header className="category-page-header">
          <h1 className="category-page-title">{t('search.title')}</h1>
          {results.length > 0 && (
            <p className="category-page-subtitle">
              {formatSearchSubtitle(
                results.length,
                filters.age != null,
                filters.partsOfCity.length > 0,
                lang,
                filters.activities.length > 0
              )}
            </p>
          )}
          {onlyActivityCategory && results.length > 0 ? (
            <CategoryCityLinks categoryId={onlyActivityCategory.id} />
          ) : null}
        </header>

        {results.length > 0 ? (
          <div className="schools-grid">
            {results.map((school) => (
              <SchoolCard
                key={school.id}
                school={school}
                categoryLabel={getSchoolCategoryLabel(school, filters, lang)}
                categoryContext={categoryIdForSchoolLink(school.categorySlugs, filters.activities)}
              />
            ))}
          </div>
        ) : (
          <div className="search-empty">
            <p>{emptyMessage.title}</p>
            <p>{emptyMessage.hint}</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default SearchResultsPage
