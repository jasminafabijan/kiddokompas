/* eslint-disable react-refresh/only-export-components -- prerender entry, not a component module */
import { renderToReadableStream } from 'react-dom/server.browser'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes } from './App'
import { categories, getCategorySlug } from './data/categories'
import { getSchoolsByCategory, SCHOOL_SLUG_ALIASES } from './data/schools'
import { SITE_ORIGIN } from './i18n/config'
import { NOINDEX, resolvePageSeo } from './i18n/pageSeo'
import { PAGE_PATHS, schoolPath } from './i18n/routes'
import { buildSiteRoutes } from './seo/siteRoutes'
import { structuredDataTags } from './seo/structuredData'

/**
 * Prerender entry (built with `vite build --ssr`, run by scripts/prerender.mjs).
 * Renders one URL to HTML and waits for lazy pages, so the file holds the full page.
 */
export const render = async (url: string) => {
  const stream = await renderToReadableStream(
    <StaticRouter location={url}>
      <AppRoutes />
    </StaticRouter>,
    {
      onError(error: unknown) {
        throw error
      },
    }
  )

  await stream.allReady
  return new Response(stream).text()
}

/** Pages that are rendered only in the browser: their content depends on the query string. */
export const SHELL_PATHS = [PAGE_PATHS.search.sr, PAGE_PATHS.search.en]

/**
 * Old URLs that the app used to accept and now answer with 301:
 * - legacy category slugs (`/kategorija/football` → `/kategorija/fudbal`), with and without a city;
 * - old school slugs (`/skola/helen-doron-zemun` → `/skola/helen-doron-beograd`).
 */
export const buildRedirects = (): Array<[string, string]> => {
  const redirects: Array<[string, string]> = []

  for (const category of categories) {
    if (getSchoolsByCategory(category.id).length === 0) {
      continue
    }

    const current = getCategorySlug(category, 'sr')

    for (const legacy of new Set([category.id, category.slug])) {
      if (legacy !== current) {
        redirects.push([`/kategorija/${legacy}`, `/kategorija/${current}`])
        redirects.push([`/kategorija/${legacy}/*`, `/kategorija/${current}/:splat`])
      }
    }
  }

  for (const [from, to] of Object.entries(SCHOOL_SLUG_ALIASES)) {
    for (const lang of ['sr', 'en'] as const) {
      redirects.push([schoolPath(lang, from), schoolPath(lang, to)])
    }
  }

  return redirects
}

export { buildSiteRoutes, NOINDEX, resolvePageSeo, SITE_ORIGIN, structuredDataTags }
