import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import BackLink from '../components/BackLink'
import CityActivityLinks from '../components/CityActivityLinks'
import Navbar from '../components/Navbar'
import SchoolCard from '../components/SchoolCard'
import { getCityBySlug } from '../data/cities'
import { getCategoryNameBySlug } from '../data/categories'
import { categoryIdForSchoolLink, getCitySchools } from '../data/schools'
import { useI18n } from '../i18n/useI18n'
import { cityHeading, citySubtitle } from '../seo/cityText'
import { stashHomeFilters, type HomeLocationState } from '../utils/searchFilters'

/** City hub `/grad/beograd`: every listed school in the city, with an activity menu. */
const CityPage = () => {
  const { city: citySlug } = useParams<{ city: string }>()
  const location = useLocation()
  const { lang, path, t } = useI18n()
  const city = citySlug ? getCityBySlug(citySlug) : undefined
  const schools = city ? getCitySchools(city.name) : []
  const [selectedActivities, setSelectedActivities] = useState<string[]>([])
  const searchFilters = (location.state as HomeLocationState | null)?.filters

  useEffect(() => {
    setSelectedActivities([])
  }, [citySlug])

  const visibleSchools =
    selectedActivities.length === 0
      ? schools
      : schools.filter((school) =>
          selectedActivities.some((activity) => school.categorySlugs.includes(activity))
        )

  const backLink = searchFilters ? (
    <BackLink
      to={path.home}
      state={{ filters: searchFilters } satisfies HomeLocationState}
      className="category-page-back"
      onClick={() => stashHomeFilters(searchFilters)}
    >
      ← {t('search.back')}
    </BackLink>
  ) : (
    <BackLink to={path.home} className="category-page-back">
      ← {t('common.backHome')}
    </BackLink>
  )

  if (!city || schools.length === 0) {
    return (
      <div className="page-shell">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-muted">{t('notFound.title')}</p>
          <BackLink to={path.home} className="mt-4 inline-block text-sm font-semibold text-primary">
            ← {t('common.backHome')}
          </BackLink>
        </div>
      </div>
    )
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8">
        {backLink}

        <header className="category-page-header">
          <h1 className="category-page-title">{cityHeading(city, lang)}</h1>
          <p className="category-page-subtitle">{citySubtitle(city, visibleSchools.length, lang)}</p>
          <CityActivityLinks
            city={city}
            selected={selectedActivities}
            onChange={setSelectedActivities}
          />
        </header>

        <div className="schools-grid">
          {visibleSchools.map((school) => {
            const slugs =
              selectedActivities.length === 0
                ? school.categorySlugs
                : selectedActivities.filter((activity) => school.categorySlugs.includes(activity))

            return (
              <SchoolCard
                key={school.id}
                school={school}
                categoryLabels={
                  selectedActivities.length === 1
                    ? undefined
                    : slugs.map((slug) => getCategoryNameBySlug(slug, lang))
                }
                categoryContext={categoryIdForSchoolLink(school.categorySlugs, selectedActivities)}
              />
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default CityPage
