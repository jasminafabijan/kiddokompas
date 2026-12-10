import { categories, getCategoryName } from '../data/categories'
import type { City } from '../data/cities'
import { getSchoolName, type School } from '../data/schools'
import type { SchoolAddress, SchoolContact } from '../data/schoolCategories/types'
import { SITE_ORIGIN } from '../i18n/config'
import { categoryPath, cityPath, PAGE_PATHS } from '../i18n/routes'
import { translate } from '../i18n/translate'
import type { Lang } from '../i18n/types'
import type { SiteRoute } from './siteRoutes'
import { toMetaDescription } from './metaDescription'

/**
 * JSON-LD for the prerendered `<head>`. Invisible on the page; Google reads it for breadcrumbs in
 * results and to understand what each page is about. Only facts already shown on the page.
 */

type JsonLd = Record<string, unknown>

const absolute = (path: string) => `${SITE_ORIGIN}${path}`

const SITE_NAME = 'KiddoKompas'

const breadcrumbs = (items: Array<{ name: string; path: string }>): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absolute(item.path),
  })),
})

const homeCrumb = (lang: Lang) => ({ name: translate(lang, 'nav.home'), path: PAGE_PATHS.home[lang] })

const categoryCrumb = (categoryId: string, lang: Lang) => {
  const category = categories.find((item) => item.id === categoryId)
  return category ? { name: getCategoryName(category, lang), path: categoryPath(lang, category.id) } : null
}

const cityCrumb = (city: City, lang: Lang) => ({ name: city.name, path: cityPath(lang, city.slug) })

const phones = (contact?: SchoolContact) =>
  contact?.phone ? (Array.isArray(contact.phone) ? contact.phone : [contact.phone]) : []

const postalAddress = (address: SchoolAddress): JsonLd => ({
  '@type': 'PostalAddress',
  streetAddress: address.street,
  addressLocality: address.city,
  addressCountry: 'RS',
})

const place = (address: SchoolAddress): JsonLd => ({
  '@type': 'Place',
  address: postalAddress(address),
  ...(address.lat != null && address.lng != null
    ? { geo: { '@type': 'GeoCoordinates', latitude: address.lat, longitude: address.lng } }
    : {}),
})

const schoolOrganization = (school: School, path: string, lang: Lang): JsonLd => {
  const contact = school.contact
  const sameAs = [contact?.website, contact?.facebook, contact?.instagram, contact?.tiktok, contact?.youtube].filter(
    (url): url is string => Boolean(url && /^https?:\/\//.test(url))
  )
  const intro = school.description?.[lang]?.find((paragraph) => paragraph.trim().length > 0)
  const image = school.imageFallback?.startsWith('/') ? absolute(school.imageFallback) : undefined
  const telephone = phones(contact)
  const locations = (school.addresses ?? []).filter((address) => address.street.trim().length > 0)

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${absolute(path)}#organization`,
    name: getSchoolName(school, lang),
    url: absolute(path),
    ...(intro ? { description: toMetaDescription(intro, 300) } : {}),
    ...(image ? { image } : {}),
    ...(telephone.length > 0 ? { telephone: telephone.length === 1 ? telephone[0] : telephone } : {}),
    ...(contact?.email ? { email: contact.email } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(locations.length > 0
      ? {
          address: locations.length === 1 ? postalAddress(locations[0]) : locations.map(postalAddress),
          location: locations.map(place),
        }
      : {}),
  }
}

export const structuredDataFor = (route: SiteRoute, lang: Lang): JsonLd[] => {
  const path = route.paths[lang]

  switch (route.kind) {
    case 'page':
      if (route.page !== 'home') {
        return []
      }

      return [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: absolute(path),
          inLanguage: lang === 'en' ? 'en' : 'sr-Latn-RS',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: SITE_NAME,
          url: absolute(PAGE_PATHS.home.sr),
          logo: absolute('/og-image.png'),
        },
      ]

    case 'category': {
      const category = categoryCrumb(route.categoryId, lang)
      return category ? [breadcrumbs([homeCrumb(lang), category])] : []
    }

    case 'categoryCity': {
      const category = categoryCrumb(route.categoryId, lang)
      return category
        ? [breadcrumbs([homeCrumb(lang), category, { name: route.city.name, path }])]
        : []
    }

    case 'city':
      return [breadcrumbs([homeCrumb(lang), cityCrumb(route.city, lang)])]

    case 'school': {
      const category = categoryCrumb(route.school.categorySlugs[0] ?? '', lang)
      const name = getSchoolName(route.school, lang)
      return [
        breadcrumbs([homeCrumb(lang), ...(category ? [category] : []), { name, path }]),
        schoolOrganization(route.school, path, lang),
      ]
    }
  }
}

/** `<script>` tags for the head. `<` is escaped so text can never close the script early. */
export const structuredDataTags = (route: SiteRoute, lang: Lang) =>
  structuredDataFor(route, lang).map(
    (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
  )
