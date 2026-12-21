import type { LocalizedParagraphs, LocalizedText } from '../../i18n/types'

export type SchoolFilters = {
    city: string
    partsOfCity: string[]
    age: number | null
    activities: string[]
}

export type SchoolContact = {
    phone?: string | string[]
    email?: string
    website?: string
    facebook?: string
    facebookLabel?: string
    instagram?: string
    tiktok?: string
    youtube?: string
}

export type SchoolAddress = {
    street: string
    city: string
    district?: string
    lat?: number
    lng?: number
    /** Opens this Google listing instead of a coordinate search that can snap to a nearby place. */
    mapsUrl?: string
    /** When set, the location link opens this school page instead of Google Maps. */
    schoolSlug?: string
    /** Dropdown label, e.g. "Centar — Vase Stajića". Falls back to district and street. */
    areaLabel?: LocalizedText
    /** Per-venue phone, email, website and socials. */
    contact?: SchoolContact
    /** When set, this hall is shown only for these categories. */
    categorySlugs?: string[]
}

/**
 * Built from one original photo by vite-school-images.ts: WebP in several widths plus one JPEG fallback.
 */
export type SchoolImage = {
    /** WebP files with their widths, for `<source srcSet>`. */
    webpSrcSet: string
    /** JPEG up to 1360 px wide: `<img src>`, Google Images and structured data. */
    src: string
    /** Size of the original photo. */
    width: number
    height: number
}

export type School = {
    id: string
    slug: string
    name: LocalizedText
    /** Optional display name when the school is opened from a specific category. */
    namesByCategory?: Partial<Record<string, LocalizedText>>
    /** Keep the record, but omit from the public catalog, map, search and school page. */
    /** Keep the record, but omit from the public catalog, map, search and school page. */
    hidden?: boolean
    categorySlugs: string[]
    city: string
    district: string
    minAge: number
    maxAge: number | null
    ageLabel: string
    /** Age shown when the school is opened from a specific category. */
    agesByCategory?: Partial<
        Record<string, { minAge: number; maxAge: number | null; ageLabel: string }>
    >
    /** One photo per school: `import xImage from '../../assets/images/schools/…/x.jpg?school'`. */
    image: SchoolImage
    description?: LocalizedParagraphs
    /** Optional override when the school is opened from a specific category. */
    descriptionsByCategory?: Partial<Record<string, LocalizedParagraphs>>
    /** Optional website override when opened from a specific category. */
    websitesByCategory?: Partial<Record<string, string>>
    /** Contact override when the school is opened from a specific category. */
    contactsByCategory?: Partial<Record<string, SchoolContact>>
    addresses?: SchoolAddress[]
    contact?: SchoolContact
    /** Brand landing page: shown when no city is selected; omitted from the map. */
    brandOverview?: boolean
    /** City branch of a brand overview school; hidden from all-cities card listings. */
    brandSchoolId?: string
}
