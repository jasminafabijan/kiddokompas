import { Link } from 'react-router-dom'
import { cities } from '../data/cities'
import { getCategoryCitySchools } from '../data/schools'
import { categoryCityPath } from '../i18n/routes'
import { useI18n } from '../i18n/useI18n'

type CategoryCityLinksProps = {
  categoryId: string
}

/**
 * „Po gradovima” links to each `/kategorija/x/grad` page that has schools.
 * Shown only where no city is chosen yet: the category page and a search for one activity.
 */
const CategoryCityLinks = ({ categoryId }: CategoryCityLinksProps) => {
  const { lang, t } = useI18n()
  const cityLinks = cities.filter((city) => getCategoryCitySchools(categoryId, city.name).length > 0)

  if (cityLinks.length === 0) {
    return null
  }

  return (
    <nav className="category-city-links" aria-label={t('category.byCity')}>
      <span>{t('category.byCity')}:</span>
      {cityLinks.map((city) => (
        <Link key={city.slug} to={categoryCityPath(lang, categoryId, city.slug)}>
          {city.name}
        </Link>
      ))}
    </nav>
  )
}

export default CategoryCityLinks
