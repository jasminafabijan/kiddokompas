import type { City } from '../data/cities'
import { formatUnitCount } from '../i18n/formatters'
import { translate } from '../i18n/translate'
import type { Lang } from '../i18n/types'

const cityInPhrase = (city: City, lang: Lang) => (lang === 'en' ? city.name : city.locative)

/** „Aktivnosti za decu u Beogradu”. H1, and the base of the title. */
export const cityHeading = (city: City, lang: Lang) =>
  translate(lang, 'city.heading', { city: cityInPhrase(city, lang) })

/** „Istražite 11 škola za decu u Beogradu — sport, umetnost, jezici i još mnogo toga.” */
export const citySubtitle = (city: City, count: number, lang: Lang) =>
  translate(lang, 'city.subtitle', {
    count: formatUnitCount(count, 'school', lang, 'acc'),
    city: cityInPhrase(city, lang),
  })
