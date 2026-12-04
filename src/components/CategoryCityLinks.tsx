import { cities, cityMatchesQuery } from '../data/cities'
import { getCategoryCitySchools } from '../data/schools'
import { categoryCityPath } from '../i18n/routes'
import { useI18n } from '../i18n/useI18n'
import LinkDropdown from './LinkDropdown'

type CategoryCityLinksProps = {
  categoryId: string
}

/** „Izaberi grad”: links to each `/kategorija/x/grad` page that has schools, A–Z. */
const CategoryCityLinks = ({ categoryId }: CategoryCityLinksProps) => {
  const { lang, t } = useI18n()
  const items = cities
    .filter((city) => getCategoryCitySchools(categoryId, city.name).length > 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'sr-Latn'))
    .map((city) => ({ key: city.slug, label: city.name, to: categoryCityPath(lang, categoryId, city.slug) }))

  return (
    <LinkDropdown
      label={t('category.chooseCity')}
      items={items}
      searchPlaceholder={t('filters.citySearch')}
      emptyLabel={t('filters.noResults')}
      matchesQuery={cityMatchesQuery}
    />
  )
}

export default CategoryCityLinks
