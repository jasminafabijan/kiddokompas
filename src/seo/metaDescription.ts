/** Google shows about 155–160 characters of a description; longer text is cut at a word with „…”. */
export const META_DESCRIPTION_MAX = 158

export const toMetaDescription = (text: string, max = META_DESCRIPTION_MAX) => {
  const clean = text.replace(/\s+/g, ' ').trim()

  if (clean.length <= max) {
    return clean
  }

  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut

  return `${base.replace(/[\s,;:.—–-]+$/, '')}…`
}
