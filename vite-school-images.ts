import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import type { Plugin } from 'vite'

/**
 * School photos: one original per school, every size made at build time.
 *
 *   import bolesnikovImage from '../../assets/images/schools/football/bolesnikov.jpg?school'
 *   … image: bolesnikovImage
 *
 * The import gives a `SchoolImage` (see src/data/schoolCategories/types.ts):
 * - `webpSrcSet`: WebP at 400, 800 and 1360 px wide (never wider than the original), so the browser
 *   downloads a small file for list cards and a large one for the school page;
 * - `src`: one JPEG up to 1360 px wide for old browsers, Google Images and structured data;
 * - `width` / `height` of the original.
 *
 * `npm run dev` serves the original file for every size, so nothing is converted while editing.
 * Built files are cached in node_modules/.cache/school-images, so unchanged photos are not reconverted.
 */

const QUERY_KEY = 'school'
const WEBP_WIDTHS = [400, 800, 1360]
const MAX_WIDTH = 1360
const WEBP_QUALITY = 82
const JPEG_QUALITY = 82
const SETTINGS_VERSION = `v1-${WEBP_WIDTHS.join('.')}-${MAX_WIDTH}-${WEBP_QUALITY}-${JPEG_QUALITY}`

const cacheDir = path.join(process.cwd(), 'node_modules', '.cache', 'school-images')

type Variant = { format: 'webp' | 'jpeg'; width: number }

const widthsFor = (originalWidth: number) => {
  const capped = Math.min(originalWidth, MAX_WIDTH)
  const widths = WEBP_WIDTHS.filter((width) => width < capped)
  return [...widths, capped]
}

const encode = async (input: Buffer, { format, width }: Variant, hash: string) => {
  const cacheFile = path.join(cacheDir, `${hash}-${SETTINGS_VERSION}-${width}.${format === 'jpeg' ? 'jpg' : 'webp'}`)

  if (fs.existsSync(cacheFile)) {
    return fs.readFileSync(cacheFile)
  }

  // rotate() applies the EXIF orientation, so the output looks the way browsers show the original.
  const pipeline = sharp(input).rotate().resize({ width, withoutEnlargement: true })
  const output =
    format === 'webp'
      ? await pipeline.webp({ quality: WEBP_QUALITY, effort: 5 }).toBuffer()
      : await pipeline.flatten({ background: '#ffffff' }).jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer()

  fs.mkdirSync(cacheDir, { recursive: true })
  fs.writeFileSync(cacheFile, output)
  return output
}

export const schoolImages = (): Plugin => {
  let isDev = false
  let base = '/'

  return {
    name: 'school-images',
    enforce: 'pre',
    configResolved(config) {
      isDev = config.command === 'serve'
      base = config.base
    },
    async load(id, options) {
      const [file, query] = id.split('?')
      if (!query || !new URLSearchParams(query).has(QUERY_KEY)) {
        return null
      }

      const isSsr = Boolean(options?.ssr)
      this.addWatchFile(file)
      const input = fs.readFileSync(file)
      const meta = await sharp(input).rotate().metadata()
      // After rotate(), metadata still reports the stored size; swap for 90° EXIF orientations.
      const turned = (meta.orientation ?? 1) >= 5
      const width = (turned ? meta.height : meta.width) ?? 0
      const height = (turned ? meta.width : meta.height) ?? 0

      if (isDev) {
        const url = JSON.stringify(`/@fs${file}`)
        return `export default { webpSrcSet: ${url} + ' ${width}w', src: ${url}, width: ${width}, height: ${height} }`
      }

      const hash = crypto.createHash('sha1').update(input).digest('hex').slice(0, 16)
      const baseName = path.basename(file).replace(/\.[^.]+$/, '').replace(/\.(avif|jpg|jpeg|png|webp)$/i, '')

      // File names are fixed here (name, width, content hash) rather than left to Rollup, so the client
      // build and the prerender (SSR) build write the same `/assets/…` URLs into the HTML.
      const emit = async (variant: Variant) => {
        const source = await encode(input, variant, hash)
        const contentHash = crypto.createHash('sha1').update(source).digest('base64url').slice(0, 8)
        const fileName = `assets/${baseName}-${variant.width}-${contentHash}.${variant.format === 'jpeg' ? 'jpg' : 'webp'}`
        if (!isSsr) {
          this.emitFile({ type: 'asset', fileName, source })
        }
        return `${base}${fileName}`
      }

      const webpSrcSet = (
        await Promise.all(
          widthsFor(width).map(async (variantWidth) => `${await emit({ format: 'webp', width: variantWidth })} ${variantWidth}w`)
        )
      ).join(', ')
      const src = await emit({ format: 'jpeg', width: Math.min(width, MAX_WIDTH) })

      return `export default ${JSON.stringify({ webpSrcSet, src, width, height })}`
    },
  }
}
