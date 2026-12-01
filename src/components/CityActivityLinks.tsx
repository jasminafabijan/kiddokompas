import { categories, getCategoryName } from '../data/categories'
import type { City } from '../data/cities'
import { getCategoryCitySchools } from '../data/schools'
import { categoryCityPath } from '../i18n/routes'
import { useI18n } from '../i18n/useI18n'
import LinkDropdown from './LinkDropdown'

type CityActivityLinksProps = {
  city: City
}

/** „Izaberi aktivnost”: links to each `/kategorija/x/grad` page in this city, A–Z. */
const CityActivityLinks = ({ city }: CityActivityLinksProps) => {
  const { lang, t } = useI18n()
  const items = categories
    .filter((category) => getCategoryCitySchools(category.id, city.name).length > 0)
    .map((category) => ({
      key: category.id,
      label: getCategoryName(category, lang),
      to: categoryCityPath(lang, category.id, city.slug),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang === 'en' ? 'en' : 'sr'))

  return <LinkDropdown label={t('city.chooseActivity')} items={items} />
}

export default CityActivityLinks
