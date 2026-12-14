/**
 * Writes a static HTML file for every indexable page, plus 404.html, sitemap.xml and 301 rules.
 * Runs after `vite build` (client, into dist/) and `vite build --ssr` (into dist-ssr/).
 *
 * File layout follows Cloudflare Pages: `/kategorija/karate` is served from `kategorija/karate.html`
 * without a trailing slash (`folder/index.html` would redirect to `/kategorija/karate/`).
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const distDir = path.join(root, 'dist')
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js')

const {
  render,
  buildSiteRoutes,
  buildRedirects,
  resolvePageSeo,
  structuredDataTags,
  NOINDEX,
  SITE_ORIGIN,
  SHELL_PATHS,
} =
  await import(pathToFileURL(serverEntry).href)

const NOT_FOUND_RENDER_PATH = '/__kiddokompas-not-found'

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')

if (!template.includes('<div id="root"></div>')) {
  throw new Error('prerender: dist/index.html has no empty <div id="root"></div>')
}

const fileForPath = (urlPath) => (urlPath === '/' ? 'index.html' : `${urlPath.slice(1)}.html`)

/** Template with this page's head and (optionally) its rendered body. */
const buildDocument = ({ seo, alternates, body, structuredData = [], clientRender = false }) => {
  const headTags = []

  if (seo.canonical) {
    const url = `${SITE_ORIGIN}${seo.canonical}`
    headTags.push(`<link rel="canonical" href="${url}" />`)
    // Link previews (WhatsApp, Viber, Facebook…). og:image stays the logo from index.html.
    headTags.push(
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="KiddoKompas" />`,
      `<meta property="og:locale" content="${seo.lang === 'en' ? 'en_US' : 'sr_RS'}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
      `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
    )
  } else {
    headTags.push(`<meta name="robots" content="${NOINDEX}" />`)
  }

  if (alternates) {
    headTags.push(`<link rel="alternate" hreflang="sr" href="${SITE_ORIGIN}${alternates.sr}" />`)
    headTags.push(`<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${alternates.en}" />`)
    headTags.push(`<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${alternates.sr}" />`)
  }

  headTags.push(...structuredData)

  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${seo.lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`)
    .replace(
      /<meta name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(seo.description)}" />`
    )
    .replace('</head>', `    ${headTags.join('\n    ')}\n</head>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root"${clientRender ? ' data-client-render' : ''}>${body ?? ''}</div>`
    )
}

const writeFile = (relativePath, contents) => {
  const target = path.join(distDir, relativePath)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, contents)
}

const started = Date.now()
const routes = buildSiteRoutes()
const written = new Set()
let pageCount = 0

for (const route of routes) {
  for (const lang of ['sr', 'en']) {
    const urlPath = route.paths[lang]
    const file = fileForPath(urlPath)

    if (written.has(file)) {
      throw new Error(`prerender: two routes write ${file}`)
    }

    const seo = resolvePageSeo(urlPath)

    if (seo.canonical !== urlPath) {
      throw new Error(`prerender: ${urlPath} has canonical ${seo.canonical}`)
    }

    const body = await render(urlPath)
    writeFile(
      file,
      buildDocument({ seo, alternates: route.paths, body, structuredData: structuredDataTags(route, lang) })
    )
    written.add(file)
    pageCount += 1
  }
}

for (const urlPath of SHELL_PATHS) {
  writeFile(fileForPath(urlPath), buildDocument({ seo: resolvePageSeo(urlPath) }))
}

// 404.html is served for any unknown URL, so its HTML (rendered for one placeholder path) never matches what
// the app renders for the real URL (language link, "school not found" vs "page not found"). It is shown at once
// and then replaced by a client render instead of being hydrated.
writeFile(
  '404.html',
  buildDocument({
    seo: resolvePageSeo(NOT_FOUND_RENDER_PATH),
    body: await render(NOT_FOUND_RENDER_PATH),
    clientRender: true,
  })
)

const sitemapUrls = routes.flatMap((route) =>
  ['sr', 'en'].map(
    (lang) => `  <url>
    <loc>${SITE_ORIGIN}${route.paths[lang]}</loc>
    <xhtml:link rel="alternate" hreflang="sr" href="${SITE_ORIGIN}${route.paths.sr}" />
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${route.paths.en}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${route.paths.sr}" />
  </url>`
  )
)

writeFile(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls.join('\n')}
</urlset>
`
)

const redirects = buildRedirects()
const redirectsFile = path.join(distDir, '_redirects')
fs.appendFileSync(
  redirectsFile,
  `\n# Generated by scripts/prerender.mjs: old URLs → current pages.\n${redirects
    .map(([from, to]) => `${from}    ${to}    301`)
    .join('\n')}\n`
)

console.log(
  `prerender: ${pageCount} pages, ${SHELL_PATHS.length} shells, 404.html, sitemap (${sitemapUrls.length} URLs), ${redirects.length} redirects in ${Date.now() - started} ms`
)
