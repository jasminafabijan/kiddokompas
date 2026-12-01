import { getCategoryName, getCategoryUnit, type Category } from '../data/categories'
import type { City } from '../data/cities'
import { formatUnitCount } from '../i18n/formatters'
import { translate } from '../i18n/translate'
import type { Lang } from '../i18n/types'

/** „Karate za decu u Novom Sadu”, „Karate for kids in Novi Sad”. Used as H1 and title base. */
export const categoryCityHeading = (category: Category, city: City, lang: Lang) =>
  translate(lang, 'category.cityHeading', {
    category: getCategoryName(category, lang),
    city: lang === 'en' ? city.name : city.locative,
  })

/** The count is left out for a single provider: „— 1 klub” only advertises a thin page. */
export const categoryCityPageTitle = (category: Category, city: City, count: number, lang: Lang) => {
  const heading = categoryCityHeading(category, city, lang)

  if (count < 2) {
    return heading
  }

  return translate(lang, 'category.cityTitleCount', {
    heading,
    count: formatUnitCount(count, getCategoryUnit(category), lang),
  })
}

export const categoryCityDescription = (category: Category, city: City, count: number, lang: Lang) => {
  const heading = categoryCityHeading(category, city, lang)

  if (count < 2) {
    return translate(lang, 'category.cityDescriptionOne', { heading })
  }

  return translate(lang, 'category.cityDescriptionMany', {
    heading,
    count: formatUnitCount(count, getCategoryUnit(category), lang, 'acc'),
  })
}
