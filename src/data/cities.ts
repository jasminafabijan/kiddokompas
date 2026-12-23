import { stripSerbianDiacritics } from './districts'

export type City = {
    name: string
    /**
     * URL slug for city pages (`/grad/novi-sad`, `/kategorija/karate/novi-sad`).
     * Written by hand once and never changed, so URLs stay stable. Đ becomes dj.
     */
    slug: string
    locative: string
}

export const DEFAULT_CITY = 'Novi Sad'

export const cities: City[] = [
    { name: DEFAULT_CITY, slug: 'novi-sad', locative: 'Novom Sadu' },
    { name: 'Beograd', slug: 'beograd', locative: 'Beogradu' },
    { name: 'Beočin', slug: 'beocin', locative: 'Beočinu' },
    { name: 'Čačak', slug: 'cacak', locative: 'Čačku' },
    { name: 'Sombor', slug: 'sombor', locative: 'Somboru' },
    { name: 'Bajmok', slug: 'bajmok', locative: 'Bajmoku' },
    { name: 'Bačka Palanka', slug: 'backa-palanka', locative: 'Bačkoj Palanci' },
    { name: 'Inđija', slug: 'indjija', locative: 'Inđiji' },
    { name: 'Kladovo', slug: 'kladovo', locative: 'Kladovu' },
    { name: 'Kragujevac', slug: 'kragujevac', locative: 'Kragujevcu' },
    { name: 'Kruševac', slug: 'krusevac', locative: 'Kruševcu' },
    { name: 'Niš', slug: 'nis', locative: 'Nišu' },
    { name: 'Nova Pazova', slug: 'nova-pazova', locative: 'Novoj Pazovi' },
    { name: 'Pančevo', slug: 'pancevo', locative: 'Pančevu' },
    { name: 'Sremska Mitrovica', slug: 'sremska-mitrovica', locative: 'Sremskoj Mitrovici' },
    { name: 'Subotica', slug: 'subotica', locative: 'Subotici' },
    { name: 'Šabac', slug: 'sabac', locative: 'Šapcu' },
    { name: 'Vršac', slug: 'vrsac', locative: 'Vršcu' },
    { name: 'Aleksandrovac', slug: 'aleksandrovac', locative: 'Aleksandrovcu' },
    { name: 'Novi Kneževac', slug: 'novi-knezevac', locative: 'Novom Kneževcu' },
    { name: 'Velika Plana', slug: 'velika-plana', locative: 'Velikoj Plani' },
    { name: 'Obrenovac', slug: 'obrenovac', locative: 'Obrenovcu' },
]

export const getCityByName = (cityName: string) => cities.find((entry) => entry.name === cityName)

export const getCityBySlug = (slug: string) => cities.find((entry) => entry.slug === slug)

export const getCityLocative = (cityName: string) => {
    const city = cities.find((entry) => entry.name === cityName)

    return city?.locative ?? cityName
}

export const getCityOptions = () =>
    cities.map((city) => city.name).sort((a, b) => a.localeCompare(b, 'sr-Latn'))

/** Matches a city name with or without Serbian diacritics (Šabac / sabac). */
export const cityMatchesQuery = (city: string, query: string) => {
    const normalized = query.trim().toLocaleLowerCase('sr')

    if (!normalized) {
        return true
    }

    const name = city.toLocaleLowerCase('sr')
    const strippedName = stripSerbianDiacritics(city).toLocaleLowerCase('en')
    const strippedQuery = stripSerbianDiacritics(normalized).toLocaleLowerCase('en')

    return name.includes(normalized) || strippedName.includes(strippedQuery)
}

/** Default catalog-map camera. Novi Sad stays framed on the city, not outlying settlements. */
export const CITY_MAP_VIEWS: Record<string, { center: [number, number]; zoom: number }> = {
    [DEFAULT_CITY]: { center: [45.252, 19.842], zoom: 13.5 },
    Beograd: { center: [44.805, 20.45], zoom: 11.5 },
    Beočin: { center: [45.2246, 19.5352], zoom: 13 },
    Čačak: { center: [43.887, 20.352], zoom: 15 },
    Sombor: { center: [45.774, 19.115], zoom: 14 },
    Bajmok: { center: [45.967, 19.415], zoom: 14 },
    'Bačka Palanka': { center: [45.25, 19.392], zoom: 14 },
    Inđija: { center: [45.049, 20.082], zoom: 14 },
    Kladovo: { center: [44.607, 22.615], zoom: 14 },
    Kragujevac: { center: [44.012, 20.911], zoom: 13 },
    Kruševac: { center: [43.583, 21.327], zoom: 14 },
    Niš: { center: [43.32, 21.896], zoom: 13 },
    'Nova Pazova': { center: [44.947, 20.216], zoom: 14 },
    Pančevo: { center: [44.871, 20.64], zoom: 14 },
    'Sremska Mitrovica': { center: [44.976, 19.612], zoom: 14 },
    Subotica: { center: [46.1, 19.667], zoom: 13 },
    Šabac: { center: [44.755, 19.69], zoom: 14 },
    Vršac: { center: [45.116, 21.303], zoom: 14 },
    Aleksandrovac: { center: [43.459, 21.051], zoom: 14 },
    'Novi Kneževac': { center: [46.048, 20.09], zoom: 14 },
    'Velika Plana': { center: [44.332, 21.074], zoom: 14 },
    Obrenovac: { center: [44.658, 20.198], zoom: 14 },
}
