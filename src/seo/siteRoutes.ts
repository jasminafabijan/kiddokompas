import { categories } from '../data/categories'
import { cities, type City } from '../data/cities'
import {
  forCatalogCards,
  getCategoryCitySchools,
  getListedSchools,
  getSchoolCities,
  type School,
} from '../data/schools'
import {
  categoryCityPath,
  categoryPath,
  cityPath,
  PAGE_PATHS,
  type PageName,
  schoolPath,
} from '../i18n/routes'
import type { Lang } from '../i18n/types'

/**
 * Single source of truth for every indexable URL on the site.
 *
 * The sitemap, prerender list, hreflang pairs and internal "other cities" links all read from here,
 * so no part of the site keeps its own rules about which pages exist.
 *
 * Rules:
 * - Only listed schools count (verified and not hidden).
 * - A category, city or category + city page exists only when it has at least one school.
 * - Counts use catalog cards, so a brand overview and its branch are not counted twice.
 * - Search (`/pretraga`) is never indexable and is not listed.
 */

export type SiteRoute =
  | { kind: 'page'; key: string; page: IndexablePage; paths: Record<Lang, string> }
  | { kind: 'category'; key: string; categoryId: string; schoolCount: number; paths: Record<Lang, string> }
  | {
      kind: 'categoryCity'
      key: string
      categoryId: string
      city: City
      schoolCount: number
      paths: Record<Lang, string>
    }
  | { kind: 'city'; key: string; city: City; schoolCount: number; paths: Record<Lang, string> }
  | { kind: 'school'; key: string; school: School; paths: Record<Lang, string> }

export type SiteRouteKind = SiteRoute['kind']

const INDEXABLE_PAGES = ['home', 'about', 'contact', 'privacy', 'map'] as const satisfies readonly PageName[]

type IndexablePage = (typeof INDEXABLE_PAGES)[number]

const bothLangs = (build: (lang: Lang) => string): Record<Lang, string> => ({
  sr: build('sr'),
  en: build('en'),
})

const schoolsInCity = (list: School[], city: string) =>
  forCatalogCards(
    list.filter((school) => getSchoolCities(school).includes(city)),
    city
  )

export const buildSiteRoutes = (): SiteRoute[] => {
  const listed = getListedSchools()
  const routes: SiteRoute[] = []

  for (const page of INDEXABLE_PAGES) {
    routes.push({ kind: 'page', key: `page:${page}`, page, paths: bothLangs((lang) => PAGE_PATHS[page][lang]) })
  }

  for (const category of categories) {
    const categorySchools = listed.filter((school) => school.categorySlugs.includes(category.id))
    const schoolCount = forCatalogCards(categorySchools, '').length

    if (schoolCount === 0) {
      continue
    }

    routes.push({
      kind: 'category',
      key: `category:${category.id}`,
      categoryId: category.id,
      schoolCount,
      paths: bothLangs((lang) => categoryPath(lang, category.id)),
    })

    for (const city of cities) {
      const count = getCategoryCitySchools(category.id, city.name).length

      if (count === 0) {
        continue
      }

      routes.push({
        kind: 'categoryCity',
        key: `category:${category.id}:${city.slug}`,
        categoryId: category.id,
        city,
        schoolCount: count,
        paths: bothLangs((lang) => categoryCityPath(lang, category.id, city.slug)),
      })
    }
  }

  for (const city of cities) {
    const schoolCount = schoolsInCity(listed, city.name).length

    if (schoolCount === 0) {
      continue
    }

    routes.push({
      kind: 'city',
      key: `city:${city.slug}`,
      city,
      schoolCount,
      paths: bothLangs((lang) => cityPath(lang, city.slug)),
    })
  }

  for (const school of listed) {
    routes.push({
      kind: 'school',
      key: `school:${school.slug}`,
      school,
      paths: bothLangs((lang) => schoolPath(lang, school.slug)),
    })
  }

  return routes
}
