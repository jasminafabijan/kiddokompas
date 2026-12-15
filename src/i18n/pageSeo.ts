import {
  formatCategorySubtitle,
  getCategoryBySlug,
  getCategoryName,
  type Category,
} from '../data/categories'
import { toMetaDescription } from '../seo/metaDescription'
import { getCityByName, getCityBySlug, type City } from '../data/cities'
import {
  getCategoryCitySchools,
  getCitySchools,
  getListedSchools,
  getSchoolBySlug,
  getSchoolName,
  type School,
} from '../data/schools'
import { categoryCityDescription, categoryCityPageTitle } from '../seo/categoryCityText'
import { cityHeading, citySubtitle } from '../seo/cityText'
import { getLangFromPath } from './helpers'
import {
  categoryCityPath,
  categoryPath,
  cityPath,
  getCategoryQueryValue,
  isHomePath,
  matchCategoryCity,
  matchCategorySlug,
  matchCitySlug,
  matchSchoolSlug,
  PAGE_PATHS,
  type PageName,
  schoolPath,
} from './routes'
import { translate } from './translate'
import type { Lang } from './types'

export const NOINDEX = 'noindex, follow'

const trimTrailingSlash = (pathname: string) =>
  pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname

const isPage = (pathname: string, name: PageName) =>
  pathname === PAGE_PATHS[name].sr || pathname === PAGE_PATHS[name].en

const countCategoryCitySchools = (category: Category, city: City) =>
  getCategoryCitySchools(category.id, city.name).length

export type PageSeo = {
  lang: Lang
  title: string
  description: string
  /** Clean canonical path, or null for noindex pages. */
  canonical: string | null
}

/**
 * School name for the `<title>`, made unique where several pages would share it:
 * - a city branch of a brand gets its city ("Tinker Labs Niš"); the brand overview keeps the plain name;
 * - other schools that share a name with another listed school get their activity ("Sportisimo: Atletika").
 * The page itself (h1) keeps the plain name.
 */
const schoolTitleName = (school: School, lang: Lang, categoryId?: string) => {
  const name = getSchoolName(school, lang, categoryId)

  if (school.brandOverview) {
    return name
  }

  if (school.brandSchoolId) {
    return name.includes(school.city) ? name : `${name} ${school.city}`
  }

  const sharesName = getListedSchools().some(
    (other) => other.id !== school.id && getSchoolName(other, lang) === getSchoolName(school, lang)
  )
  const category = getCategoryBySlug(categoryId ?? school.categorySlugs[0] ?? '')

  return sharesName && category ? `${name}: ${getCategoryName(category, lang)}` : name
}

type ResolvedSeo = Omit<PageSeo, 'lang' | 'description'> & { description?: string }

/**
 * Title, description and canonical for a URL. Used in the browser (DocumentLang) and by the prerender,
 * so the static HTML and the live page always agree.
 *
 * Query URL rules:
 * - `/pretraga?…`: always noindex.
 * - `/mapa?…`: noindex; plain `/mapa` is indexable.
 * - `/kategorija/x?grad=…`: canonical `/kategorija/x/grad` when that page exists, else `/kategorija/x`.
 * - `/skola/x?kategorija=…` and `?lokacija=…`: canonical `/skola/x`.
 * - Any other parameter (`utm_…`, `fbclid`): ignored by the canonical.
 */
export const resolvePageSeo = (rawPathname: string, search = ''): PageSeo => {
  const pathname = trimTrailingSlash(rawPathname)
  const lang = getLangFromPath(pathname)
  const params = new URLSearchParams(search)
  const t = (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars)
  const pageTitle = (page: string) => t('seo.pageTitle', { page })

  const resolve = (): ResolvedSeo => {
  if (isHomePath(pathname)) {
    return { title: t('seo.homeTitle'), canonical: PAGE_PATHS.home[lang] }
  }

  if (isPage(pathname, 'search')) {
    return { title: pageTitle(t('search.title')), canonical: null }
  }

  if (isPage(pathname, 'map')) {
    return {
      title: pageTitle(t('map.title')),
      description: t('seo.mapDescription'),
      canonical: params.toString() ? null : PAGE_PATHS.map[lang],
    }
  }

  if (isPage(pathname, 'about')) {
    return {
      title: pageTitle(t('nav.about')),
      description: toMetaDescription(t('about.p1')),
      canonical: PAGE_PATHS.about[lang],
    }
  }

  if (isPage(pathname, 'contact')) {
    return {
      title: pageTitle(t('footer.contact')),
      description: t('contact.lead'),
      canonical: PAGE_PATHS.contact[lang],
    }
  }

  if (isPage(pathname, 'privacy')) {
    return {
      title: pageTitle(t('footer.privacy')),
      // First sentence only: the next one names the site owner and is cut off mid-way.
      description: toMetaDescription(`${t('privacy.intro').split('. ')[0]}.`),
      canonical: PAGE_PATHS.privacy[lang],
    }
  }

  const citySlug = matchCitySlug(pathname)
  if (citySlug) {
    const city = getCityBySlug(citySlug)
    const count = city ? getCitySchools(city.name).length : 0

    if (!city || count === 0) {
      return { title: pageTitle(t('notFound.title')), canonical: null }
    }

    return {
      title: pageTitle(cityHeading(city, lang)),
      description: citySubtitle(city, count, lang),
      canonical: cityPath(lang, city.slug),
    }
  }

  const categoryCity = matchCategoryCity(pathname)
  if (categoryCity) {
    const category = getCategoryBySlug(categoryCity.slug)
    const city = getCityBySlug(categoryCity.citySlug)
    const count = category && city ? countCategoryCitySchools(category, city) : 0

    if (!category || !city || count === 0) {
      return { title: pageTitle(t('notFound.title')), canonical: null }
    }

    return {
      title: pageTitle(categoryCityPageTitle(category, city, count, lang)),
      description: categoryCityDescription(category, city, count, lang),
      canonical: categoryCityPath(lang, category.id, city.slug),
    }
  }

  const categorySlug = matchCategorySlug(pathname)
  if (categorySlug) {
    const category = getCategoryBySlug(categorySlug)

    if (!category) {
      return { title: pageTitle(t('category.notFound')), canonical: null }
    }

    const queryCity = params.get('grad') ?? params.get('city')
    const city = queryCity ? (getCityByName(queryCity) ?? getCityBySlug(queryCity)) : undefined
    const canonical =
      city && countCategoryCitySchools(category, city) > 0
        ? categoryCityPath(lang, category.id, city.slug)
        : categoryPath(lang, category.id)

    return {
      title: pageTitle(getCategoryName(category, lang)),
      description: toMetaDescription(formatCategorySubtitle(category, '', lang)),
      canonical,
    }
  }

  const schoolSlug = matchSchoolSlug(pathname)
  if (schoolSlug) {
    const school = getSchoolBySlug(schoolSlug)

    if (!school) {
      return { title: pageTitle(t('school.notFound')), canonical: null }
    }

    const queryCategory = getCategoryQueryValue(params)
    const categoryId = queryCategory ? getCategoryBySlug(queryCategory)?.id : undefined
    const activeCategory =
      categoryId && school.categorySlugs.includes(categoryId) ? categoryId : undefined

    // Overview text, not the ?kategorija= variant: the canonical URL is the same for both.
    const intro = school.description?.[lang]?.find((paragraph) => paragraph.trim().length > 0)

    return {
      title: pageTitle(schoolTitleName(school, lang, activeCategory)),
      description: intro ? toMetaDescription(intro) : undefined,
      canonical: schoolPath(lang, school.slug),
    }
  }

  return { title: pageTitle(t('notFound.title')), canonical: null }
  }

  const seo = resolve()
  return { ...seo, lang, description: seo.description ?? t('seo.homeDescription') }
}
