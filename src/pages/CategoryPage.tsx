import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import BackLink from '../components/BackLink'
import CategoryCityLinks from '../components/CategoryCityLinks'
import Navbar from '../components/Navbar'
import SchoolCard from '../components/SchoolCard'
import {
  formatCategorySubtitle,
  getCategoryBySlug,
  getCategoryName,
  getCategorySlug,
} from '../data/categories'
import { getCityByName, getCityBySlug } from '../data/cities'
import { getSchoolCities, forCatalogCards, getSchoolsByCategory } from '../data/schools'
import { categoryCityPath, categoryPath } from '../i18n/routes'
import { useI18n } from '../i18n/useI18n'
import { categoryCityHeading } from '../seo/categoryCityText'
import { stashHomeFilters, type HomeLocationState } from '../utils/searchFilters'

const CITY_QUERY_KEYS = ['grad', 'city'] as const

const getCityFromQuery = (searchParams: URLSearchParams) =>
  searchParams.get(CITY_QUERY_KEYS[0]) ?? searchParams.get(CITY_QUERY_KEYS[1])

const getSelectedCity = (
  searchParams: URLSearchParams,
  categoryCities: string[]
) => {
  const cityFromQuery = getCityFromQuery(searchParams)

  if (cityFromQuery) {
    return cityFromQuery
  }

  if (categoryCities.length === 1) {
    return categoryCities[0]
  }

  return ''
}

const withQuery = (path: string, params: URLSearchParams) => {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

/**
 * Category hub (`/kategorija/karate`) and category + city page (`/kategorija/karate/novi-sad`).
 * The old `?grad=Novi Sad` filter forwards to the city page when that page exists.
 */
const CategoryPage = () => {
  const { slug, city: citySlug } = useParams<{ slug: string; city?: string }>()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const { lang, path, t } = useI18n()
  const category = slug ? getCategoryBySlug(slug) : undefined
  const categorySchools = category ? getSchoolsByCategory(category.id, lang) : []

  if (category && categorySchools.length === 0) {
    return <Navigate to={path.homeCategories} replace />
  }

  const categoryCities = [...new Set(categorySchools.flatMap((school) => getSchoolCities(school)))]
  const cityPage = citySlug ? getCityBySlug(citySlug) : undefined
  const cityPageMissing = citySlug != null && (!cityPage || !categoryCities.includes(cityPage.name))

  if (!category || cityPageMissing) {
    return (
      <div className="page-shell">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-muted">{t(category ? 'notFound.title' : 'category.notFound')}</p>
          <BackLink to={path.homeCategories} className="mt-4 inline-block text-sm font-semibold text-primary">
            ← {t('common.backHome')}
          </BackLink>
        </div>
      </div>
    )
  }

  const canonicalSlug = getCategorySlug(category, lang)
  if (slug !== canonicalSlug) {
    const target = cityPage
      ? categoryCityPath(lang, category.id, cityPage.slug)
      : categoryPath(lang, category.id)
    return <Navigate to={withQuery(target, searchParams)} replace />
  }

  if (!cityPage) {
    const queryCity = getCityFromQuery(searchParams)
    const target = queryCity ? (getCityByName(queryCity) ?? getCityBySlug(queryCity)) : undefined

    if (target && categoryCities.includes(target.name)) {
      const rest = new URLSearchParams(searchParams)
      CITY_QUERY_KEYS.forEach((key) => rest.delete(key))
      return <Navigate to={withQuery(categoryCityPath(lang, category.id, target.slug), rest)} replace />
    }
  }

  const selectedCity = cityPage?.name ?? getSelectedCity(searchParams, categoryCities)
  const subtitleCity = cityPage?.name ?? getCityFromQuery(searchParams) ?? ''
  const visibleSchools = forCatalogCards(
    selectedCity
      ? categorySchools.filter((school) => getSchoolCities(school).includes(selectedCity))
      : categorySchools,
    selectedCity
  )
  const searchFilters = (location.state as HomeLocationState | null)?.filters
  const categoryName = getCategoryName(category, lang)

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8">
        {searchFilters ? (
          <BackLink
            to={path.home}
            state={{ filters: searchFilters } satisfies HomeLocationState}
            className="category-page-back"
            onClick={() => stashHomeFilters(searchFilters)}
          >
            ← {t('search.back')}
          </BackLink>
        ) : cityPage ? (
          <BackLink to={categoryPath(lang, category.id)} className="category-page-back">
            ← {categoryName}
          </BackLink>
        ) : (
          <BackLink to={path.homeCategories} className="category-page-back">
            ← {t('common.backHome')}
          </BackLink>
        )}

        <header className="category-page-header">
          <h1 className="category-page-title">
            {cityPage ? categoryCityHeading(category, cityPage, lang) : categoryName}
          </h1>
          <p className="category-page-subtitle">
            {formatCategorySubtitle(category, subtitleCity, lang)}
          </p>

          {cityPage ? null : <CategoryCityLinks categoryId={category.id} />}
        </header>

        {visibleSchools.length > 0 ? (
          <div className="schools-grid">
            {visibleSchools.map((school) => (
              <SchoolCard key={school.id} school={school} categoryContext={category.id} />
            ))}
          </div>
        ) : (
          <p className="text-muted">{t('category.empty')}</p>
        )}
      </main>
    </div>
  )
}

export default CategoryPage
