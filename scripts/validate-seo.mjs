/**
 * Checks the finished dist/ after prerender, so SEO mistakes stop the build instead of reaching Google.
 * Reads only the generated files; changes nothing.
 *
 * Errors (build fails): a sitemap URL without its page, a page without title/description/canonical,
 * canonical pointing elsewhere, a noindex page in the sitemap, one-sided hreflang, broken JSON-LD,
 * an internal link to a page that does not exist.
 * Warnings (build continues): duplicate titles or descriptions, overlong titles or descriptions.
 */
import fs from 'node:fs'
import path from 'node:path'

const distDir = path.join(process.cwd(), 'dist')
const SITE_ORIGIN = 'https://kiddokompas.rs'

const errors = []
const warnings = []

const read = (file) => fs.readFileSync(path.join(distDir, file), 'utf8')
const fileForPath = (urlPath) => (urlPath === '/' ? 'index.html' : `${urlPath.slice(1)}.html`)
const exists = (file) => fs.existsSync(path.join(distDir, file))

const decode = (value) =>
  value
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')

const match = (html, pattern) => {
  const found = html.match(pattern)
  return found ? decode(found[1]) : undefined
}

// --- Sitemap ---
const sitemap = read('sitemap.xml')
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const sitemapPaths = new Set(sitemapUrls.map((url) => url.slice(SITE_ORIGIN.length) || '/'))

if (sitemapUrls.length === 0) {
  errors.push('sitemap.xml has no URLs')
}

for (const url of sitemapUrls) {
  if (!url.startsWith(SITE_ORIGIN)) {
    errors.push(`sitemap: ${url} is not on ${SITE_ORIGIN}`)
  }
}

// --- Redirect sources (links to them are allowed but reported) ---
const redirectSources = new Set(
  read('_redirects')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/)[0])
)

const isKnownPath = (urlPath) =>
  sitemapPaths.has(urlPath) || exists(fileForPath(urlPath)) || redirectSources.has(urlPath)

// --- Every page in the sitemap ---
const titles = new Map()
const descriptions = new Map()

for (const urlPath of sitemapPaths) {
  const file = fileForPath(urlPath)

  if (!exists(file)) {
    errors.push(`${urlPath}: in sitemap but ${file} is missing`)
    continue
  }

  const html = read(file)
  const where = urlPath

  const title = match(html, /<title>([^<]*)<\/title>/)
  const description = match(html, /<meta name="description" content="([^"]*)"/)
  const canonical = match(html, /<link rel="canonical" href="([^"]*)"/)

  if (!title?.trim()) errors.push(`${where}: missing <title>`)
  if (!description?.trim()) errors.push(`${where}: missing meta description`)
  if (!canonical) errors.push(`${where}: missing canonical`)
  else if (canonical !== `${SITE_ORIGIN}${urlPath}`) errors.push(`${where}: canonical is ${canonical}`)
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) errors.push(`${where}: noindex page is in the sitemap`)

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length
  if (h1Count !== 1) warnings.push(`${where}: ${h1Count} <h1> elements`)

  if (title) {
    if (title.length > 70) warnings.push(`${where}: title is ${title.length} characters`)
    titles.set(title, [...(titles.get(title) ?? []), urlPath])
  }

  if (description) {
    if (description.length > 170) warnings.push(`${where}: description is ${description.length} characters`)
    descriptions.set(description, [...(descriptions.get(description) ?? []), urlPath])
  }

  // hreflang: each alternate must exist and point back.
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => ({
    lang: m[1],
    href: m[2],
  }))

  for (const { lang, href } of alternates) {
    const altPath = href.slice(SITE_ORIGIN.length) || '/'

    if (!sitemapPaths.has(altPath)) {
      errors.push(`${where}: hreflang ${lang} → ${altPath} is not in the sitemap`)
      continue
    }

    if (lang !== 'x-default' && altPath !== urlPath) {
      const back = read(fileForPath(altPath))
      if (!back.includes(`href="${SITE_ORIGIN}${urlPath}"`)) {
        errors.push(`${where}: hreflang ${lang} → ${altPath} does not link back`)
      }
    }
  }

  // JSON-LD must parse.
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json)
    } catch (error) {
      errors.push(`${where}: invalid JSON-LD (${error.message})`)
    }
  }

  // Internal links in the prerendered body.
  const body = html.slice(html.indexOf('<div id="root"'))
  for (const [, href] of body.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) {
    const linkPath = decode(href)
    if (linkPath.startsWith('/assets/') || linkPath === '/') continue
    if (!isKnownPath(linkPath)) errors.push(`${where}: link to ${linkPath}, which does not exist`)
    else if (redirectSources.has(linkPath)) warnings.push(`${where}: link to ${linkPath} goes through a redirect`)
  }
}

// Duplicates only count within one language: a school name is the same in Serbian and English.
const langOf = (urlPath) => (urlPath === '/en' || urlPath.startsWith('/en/') ? 'en' : 'sr')

const reportDuplicates = (map, label) => {
  for (const [text, paths] of map) {
    for (const lang of ['sr', 'en']) {
      const same = paths.filter((urlPath) => langOf(urlPath) === lang)
      if (same.length > 1) warnings.push(`same ${label} on ${same.length} pages: ${same.join(', ')} ("${text.slice(0, 60)}")`)
    }
  }
}

reportDuplicates(titles, 'title')
reportDuplicates(descriptions, 'description')

// --- robots.txt ---
if (!exists('robots.txt') || !read('robots.txt').includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)) {
  errors.push('robots.txt does not point to the sitemap')
}

const unique = (list) => [...new Set(list)]

for (const warning of unique(warnings)) console.warn(`seo warning: ${warning}`)
for (const error of unique(errors)) console.error(`seo error: ${error}`)

console.log(`seo: ${sitemapPaths.size} pages checked, ${unique(errors).length} errors, ${unique(warnings).length} warnings`)

if (errors.length > 0) {
  process.exit(1)
}
