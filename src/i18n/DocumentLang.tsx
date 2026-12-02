import { useLocation } from 'react-router-dom'
import { SITE_ORIGIN } from './config'
import { NOINDEX, resolvePageSeo } from './pageSeo'
import { useIsomorphicLayoutEffect } from '../utils/useIsomorphicLayoutEffect'

const setMetaDescription = (description: string) => {
  const meta = document.querySelector('meta[name="description"]')
  if (meta) {
    meta.setAttribute('content', description)
  }
}

/** Indexable pages get no robots meta; filter, search and not-found pages get `noindex, follow`. */
const setRobots = (content: string | null) => {
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')

  if (!content) {
    meta?.remove()
    return
  }

  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'robots'
    document.head.appendChild(meta)
  }

  meta.content = content
}

/** Canonical is the clean path without query or trailing slash. Noindex pages get none. */
const setCanonical = (path: string | null) => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')

  if (!path) {
    link?.remove()
    return
  }

  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }

  link.href = `${SITE_ORIGIN}${path}`
}

/** Keep `<html lang>`, title, description, robots and canonical in sync with the route (rules in pageSeo.ts). */
const DocumentLang = () => {
  const { pathname, search } = useLocation()

  useIsomorphicLayoutEffect(() => {
    const seo = resolvePageSeo(pathname, search)

    document.documentElement.lang = seo.lang
    document.title = seo.title
    setMetaDescription(seo.description)
    setCanonical(seo.canonical)
    setRobots(seo.canonical ? null : NOINDEX)
  }, [pathname, search])

  return null
}

export default DocumentLang
