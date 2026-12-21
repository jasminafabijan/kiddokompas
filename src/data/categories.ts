import { getCityLocative } from './cities'
import { getLocalizedText } from '../i18n/helpers'
import type { Lang, LocalizedText } from '../i18n/types'

export type Category = {
  id: string
  name: LocalizedText
  /** Stable legacy slug (same as id). Still accepted in Serbian URLs. */
  slug: string
  /** Localized route slugs. `id` stays the canonical key. */
  slugs: { sr: string; en: string }
  subtitle: LocalizedText
  pageSubtitle?: LocalizedText
  /** Serbian accusative for phrases like „Nazad na …”. English uses `name`. */
  nameAccusative?: string
  /** What one provider is called in counts („4 kluba”, „5 škola”). Defaults to `school`. */
  unit?: CountUnit
}

export type CountUnit = 'school' | 'club' | 'program' | 'course'

export const categories: Category[] = [
  {
    id: 'ballet',
    name: { sr: 'Balet', en: 'Ballet' },
    slug: 'ballet',
    slugs: { sr: 'balet', en: 'ballet' },
    subtitle: { sr: 'Škole klasičnog baleta', en: 'Classical ballet schools' },
    pageSubtitle: {
      sr: 'Istražite škole klasičnog baleta u {city} — za gracioznost, držanje i ljubav prema sceni.',
      en: 'Explore classical ballet schools in {city} — for grace, posture and a love of the stage.',
    },
  },
  {
    id: 'jazz-ballet',
    name: { sr: 'Moderan ples', en: 'Modern dance' },
    slug: 'jazz-ballet',
    slugs: { sr: 'moderan-ples', en: 'modern-dance' },
    subtitle: { sr: 'Škole modernog plesa', en: 'Modern dance schools' },
    pageSubtitle: {
      sr: 'Istražite škole modernog plesa u {city} — za energiju, ritam i slobodniji plesni izraz.',
      en: 'Explore modern dance schools in {city} — for energy, rhythm and a freer dance expression.',
    },
  },
  {
    id: 'dance-sport',
    name: { sr: 'Sportski ples', en: 'DanceSport' },
    slug: 'dance-sport',
    slugs: { sr: 'sportski-ples', en: 'dancesport' },
    subtitle: { sr: 'Škole sportskog plesa', en: 'DanceSport schools' },
    pageSubtitle: {
      sr: 'Istražite škole sportskog plesa u {city} — za ritam, gracioznost i sigurnost u svakom koraku.',
      en: 'Explore DanceSport schools in {city} — for rhythm, grace and confidence in every step.',
    },
  },
  {
    id: 'football',
    name: { sr: 'Fudbal', en: 'Football' },
    slug: 'football',
    slugs: { sr: 'fudbal', en: 'football' },
    subtitle: { sr: 'Škole fudbala', en: 'Football schools' },
    pageSubtitle: {
      sr: 'Istražite škole fudbala u {city} — za igru, timski duh i sportsku energiju.',
      en: 'Explore football schools in {city} — for play, teamwork and sporting energy.',
    },
  },
  {
    id: 'american-football',
    name: { sr: 'Američki fudbal', en: 'American football' },
    slug: 'american-football',
    slugs: { sr: 'americki-fudbal', en: 'american-football' },
    subtitle: { sr: 'Klubovi američkog fudbala', en: 'American football clubs' },
    unit: 'club',
  },
  {
    id: 'flag-football',
    name: { sr: 'Fleg fudbal', en: 'Flag football' },
    nameAccusative: 'fleg fudbal',
    slug: 'flag-football',
    slugs: { sr: 'fleg-fudbal', en: 'flag-football' },
    subtitle: { sr: 'Klubovi fleg fudbala', en: 'Flag football clubs' },
    unit: 'club',
    pageSubtitle: {
      sr: 'Istražite klubove fleg fudbala u {city} — za brzinu, timski duh i igru bez obaranja.',
      en: 'Explore flag football clubs in {city} — for speed, teamwork and play without tackling.',
    },
  },
  {
    id: 'acting',
    name: { sr: 'Gluma', en: 'Acting' },
    nameAccusative: 'glumu',
    slug: 'acting',
    slugs: { sr: 'gluma', en: 'acting' },
    subtitle: { sr: 'Škole glume', en: 'Acting schools' },
    pageSubtitle: {
      sr: 'Istražite škole glume u {city} — za maštu, govor, pokret i više samopouzdanja.',
      en: 'Explore acting schools in {city} — for imagination, speech, movement and more confidence.',
    },
  },
  {
    id: 'basketball',
    name: { sr: 'Košarka', en: 'Basketball' },
    nameAccusative: 'košarku',
    slug: 'basketball',
    slugs: { sr: 'kosarka', en: 'basketball' },
    subtitle: { sr: 'Škole košarke', en: 'Basketball schools' },
    pageSubtitle: {
      sr: 'Istražite košarkaške škole u {city} — za decu koja vole igru, pokret i izazov pod obručima.',
      en: 'Explore basketball schools in {city} — for children who love the game, movement and a challenge under the hoop.',
    },
  },
  {
    id: 'volleyball',
    name: { sr: 'Odbojka', en: 'Volleyball' },
    nameAccusative: 'odbojku',
    slug: 'volleyball',
    slugs: { sr: 'odbojka', en: 'volleyball' },
    subtitle: { sr: 'Škole odbojke', en: 'Volleyball schools' },
    pageSubtitle: {
      sr: 'Istražite škole odbojke u {city} — za razvoj koordinacije i timskog duha u igri preko mreže.',
      en: 'Explore volleyball schools in {city} — for coordination and teamwork in the game over the net.',
    },
  },
  {
    id: 'handball',
    name: { sr: 'Rukomet', en: 'Handball' },
    slug: 'handball',
    slugs: { sr: 'rukomet', en: 'handball' },
    subtitle: { sr: 'Škole rukometa', en: 'Handball schools' },
  },
  {
    id: 'tennis',
    name: { sr: 'Tenis', en: 'Tennis' },
    slug: 'tennis',
    slugs: { sr: 'tenis', en: 'tennis' },
    subtitle: { sr: 'Škole tenisa', en: 'Tennis schools' },
    pageSubtitle: {
      sr: 'Istražite škole tenisa u {city} — za fokus, koordinaciju i sigurnost u svakom udarcu.',
      en: 'Explore tennis schools in {city} — for focus, coordination and confidence in every stroke.',
    },
  },
  {
    id: 'table-tennis',
    name: { sr: 'Stoni tenis', en: 'Table tennis' },
    slug: 'table-tennis',
    slugs: { sr: 'stoni-tenis', en: 'table-tennis' },
    subtitle: { sr: 'Škole stonog tenisa', en: 'Table tennis schools' },
    pageSubtitle: {
      sr: 'Istražite škole stonog tenisa u {city} — za fokus, brzinu reakcije i sigurnost za stolom.',
      en: 'Explore table tennis schools in {city} — for focus, reaction speed and confidence at the table.',
    },
  },
  {
    id: 'athletics',
    name: { sr: 'Atletika', en: 'Athletics' },
    nameAccusative: 'atletiku',
    slug: 'athletics',
    slugs: { sr: 'atletika', en: 'athletics' },
    subtitle: { sr: 'Škole atletike', en: 'Athletics schools' },
    pageSubtitle: {
      sr: 'Istražite škole atletike u {city} — za razvoj brzine, izdržljivosti i pravilnog pokreta.',
      en: 'Explore athletics schools in {city} — for developing speed, endurance and proper movement.',
    },
  },
  {
    id: 'roller-skating',
    name: { sr: 'Roleri', en: 'Roller skating' },
    nameAccusative: 'rolere',
    slug: 'roller-skating',
    slugs: { sr: 'roleri', en: 'roller-skating' },
    subtitle: { sr: 'Škole rolanja', en: 'Roller skating schools' },
    pageSubtitle: {
      sr: 'Istražite škole rolanja u {city} — za ravnotežu, sigurnu vožnju i uživanje na otvorenom.',
      en: 'Explore roller skating schools in {city} — for balance, safe skating and time outdoors.',
    },
  },
  {
    id: 'ice-hockey',
    name: { sr: 'Hokej na ledu', en: 'Ice hockey' },
    slug: 'ice-hockey',
    slugs: { sr: 'hokej-na-ledu', en: 'ice-hockey' },
    subtitle: { sr: 'Hokejaški klubovi', en: 'Ice hockey clubs' },
    unit: 'club',
  },
  {
    id: 'figure-skating',
    name: { sr: 'Umetničko klizanje', en: 'Figure skating' },
    slug: 'figure-skating',
    slugs: { sr: 'umetnicko-klizanje', en: 'figure-skating' },
    subtitle: { sr: 'Škole umetničkog klizanja', en: 'Figure skating schools' },
  },
  {
    id: 'karate',
    name: { sr: 'Karate', en: 'Karate' },
    slug: 'karate',
    slugs: { sr: 'karate', en: 'karate' },
    subtitle: { sr: 'Škole karatea', en: 'Karate schools' },
    pageSubtitle: {
      sr: 'Istražite karate klubove u {city} — za fokus, disciplinu i sigurnost u pokretu.',
      en: 'Explore karate clubs in {city} — for focus, discipline and confidence in movement.',
    },
  },
  {
    id: 'boxing',
    name: { sr: 'Boks', en: 'Boxing' },
    slug: 'boxing',
    slugs: { sr: 'boks', en: 'boxing' },
    subtitle: { sr: 'Škole boksa', en: 'Boxing schools' },
    pageSubtitle: {
      sr: 'Istražite škole boksa u {city} — za disciplinu, koordinaciju i zdrav sportski duh.',
      en: 'Explore boxing schools in {city} — for discipline, coordination and a healthy sporting spirit.',
    },
  },
  {
    id: 'aikido',
    name: { sr: 'Aikido', en: 'Aikido' },
    slug: 'aikido',
    slugs: { sr: 'aikido', en: 'aikido' },
    subtitle: { sr: 'Škole aikida', en: 'Aikido schools' },
    pageSubtitle: {
      sr: 'Istražite škole aikida u {city} — za disciplinu, poštovanje i sklad pokreta.',
      en: 'Explore aikido schools in {city} — for discipline, respect and harmony in movement.',
    },
  },
  {
    id: 'judo',
    name: { sr: 'Džudo', en: 'Judo' },
    slug: 'judo',
    slugs: { sr: 'dzudo', en: 'judo' },
    subtitle: { sr: 'Škole džudoa', en: 'Judo schools' },
    pageSubtitle: {
      sr: 'Istražite škole džudoa u {city} — za disciplinu, ravnotežu i samokontrolu.',
      en: 'Explore judo schools in {city} — for discipline, balance and self-control.',
    },
  },
  {
    id: 'sambo',
    name: { sr: 'Sambo', en: 'Sambo' },
    slug: 'sambo',
    slugs: { sr: 'sambo', en: 'sambo' },
    subtitle: { sr: 'Klubovi samboa', en: 'Sambo clubs' },
    unit: 'club',
  },
  {
    id: 'taekwondo',
    name: { sr: 'Tekvondo', en: 'Taekwondo' },
    slug: 'taekwondo',
    slugs: { sr: 'tekvondo', en: 'taekwondo' },
    subtitle: { sr: 'Škole tekvondoa', en: 'Taekwondo schools' },
  },
  {
    id: 'wrestling',
    name: { sr: 'Rvanje', en: 'Wrestling' },
    slug: 'wrestling',
    slugs: { sr: 'rvanje', en: 'wrestling' },
    subtitle: { sr: 'Klubovi rvanja', en: 'Wrestling clubs' },
    unit: 'club',
  },
  {
    id: 'fencing',
    name: { sr: 'Mačevanje', en: 'Fencing' },
    slug: 'fencing',
    slugs: { sr: 'macevanje', en: 'fencing' },
    subtitle: { sr: 'Mačevalački klubovi', en: 'Fencing clubs' },
    unit: 'club',
  },
  {
    id: 'shooting',
    name: { sr: 'Streljaštvo', en: 'Shooting' },
    slug: 'shooting',
    slugs: { sr: 'streljastvo', en: 'shooting' },
    subtitle: { sr: 'Streljački klubovi', en: 'Shooting clubs' },
    unit: 'club',
  },
  {
    id: 'bowling',
    name: { sr: 'Kuglanje', en: 'Nine-pin bowling' },
    nameAccusative: 'kuglanje',
    slug: 'bowling',
    slugs: { sr: 'kuglanje', en: 'bowling' },
    subtitle: { sr: 'Kuglaški klubovi', en: 'Nine-pin bowling clubs' },
    unit: 'club',
    pageSubtitle: {
      sr: 'Istražite kuglaške klubove u {city} — za preciznost, strpljenje i igru na stazi.',
      en: 'Explore nine-pin bowling clubs in {city} — for precision, patience and the game on the lane.',
    },
  },
  {
    id: 'capoeira',
    name: { sr: 'Kapuera', en: 'Capoeira' },
    nameAccusative: 'kapueru',
    slug: 'capoeira',
    slugs: { sr: 'kapuera', en: 'capoeira' },
    subtitle: { sr: 'Škole kapuere', en: 'Capoeira schools' },
    pageSubtitle: {
      sr: 'Istražite škole kapuere u {city} — za spoj igre, muzike i borilačke veštine.',
      en: 'Explore capoeira schools in {city} — for a blend of play, music and martial art.',
    },
  },
  {
    id: 'chess',
    name: { sr: 'Šah', en: 'Chess' },
    slug: 'chess',
    slugs: { sr: 'sah', en: 'chess' },
    subtitle: { sr: 'Škole šaha', en: 'Chess schools' },
    pageSubtitle: {
      sr: 'Istražite škole šaha u {city} — za koncentraciju, strpljenje i logičko razmišljanje.',
      en: 'Explore chess schools in {city} — for concentration, patience and logical thinking.',
    },
  },
  {
    id: 'rowing',
    name: { sr: 'Veslanje', en: 'Rowing' },
    slug: 'rowing',
    slugs: { sr: 'veslanje', en: 'rowing' },
    subtitle: { sr: 'Škole veslanja', en: 'Rowing schools' },
  },
  {
    id: 'swimming',
    name: { sr: 'Plivanje', en: 'Swimming' },
    slug: 'swimming',
    slugs: { sr: 'plivanje', en: 'swimming' },
    subtitle: { sr: 'Škole plivanja', en: 'Swimming schools' },
    pageSubtitle: {
      sr: 'Istražite škole plivanja u {city} — za decu koja vole vodu ili tek treba da je zavole.',
      en: 'Explore swimming schools in {city} — for children who already love the water, or are just about to.',
    },
  },
  {
    id: 'mini-sports',
    name: { sr: 'Sportić', en: 'Mini Sports' },
    slug: 'mini-sports',
    slugs: { sr: 'sportic', en: 'mini-sports' },
    subtitle: { sr: 'Prvi samostalni treninzi', en: 'First independent training' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite programe Sportića u {city} — za prve samostalne treninge kroz igru, priču i navikavanje na grupu.',
      en: 'Explore Sportić programs in {city} — for first independent training through play, story and getting used to a group.',
    },
  },
  {
    id: 'kids-sports',
    name: { sr: 'Školica sporta', en: 'Kids’ Sports' },
    nameAccusative: 'školicu sporta',
    slug: 'kids-sports',
    slugs: { sr: 'skolica-sporta', en: 'kids-sports' },
    subtitle: { sr: 'Školice sporta za predškolce', en: 'Sports programs for preschoolers' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite školice sporta u {city} — za igru, razvoj motorike i prve sportske korake.',
      en: 'Explore kids’ sports programs in {city} — for play, motor development and first steps in sport.',
    },
  },
  {
    id: 'developmental-gymnastics',
    name: { sr: 'Razvojna gimnastika', en: 'Developmental gymnastics' },
    nameAccusative: 'razvojnu gimnastiku',
    slug: 'developmental-gymnastics',
    slugs: { sr: 'razvojna-gimnastika', en: 'developmental-gymnastics' },
    subtitle: { sr: 'Škole razvojne gimnastike', en: 'Developmental gymnastics schools' },
    pageSubtitle: {
      sr: 'Istražite škole razvojne gimnastike u {city} — za koordinaciju, držanje i motoričku osnovu kroz igru.',
      en: 'Explore developmental gymnastics schools in {city} — for coordination, posture and a motor foundation through play.',
    },
  },
  {
    id: 'rhythmic-gymnastics',
    name: { sr: 'Ritmička gimnastika', en: 'Rhythmic gymnastics' },
    slug: 'rhythmic-gymnastics',
    slugs: { sr: 'ritmicka-gimnastika', en: 'rhythmic-gymnastics' },
    subtitle: { sr: 'Klubovi ritmičke gimnastike', en: 'Rhythmic gymnastics clubs' },
    unit: 'club',
  },
  {
    id: 'teen-workout',
    name: { sr: 'Fitnes za tinejdžere', en: 'Teen workout' },
    nameAccusative: 'fitnes za tinejdžere',
    slug: 'teen-workout',
    slugs: { sr: 'fitnes-za-tinejdzere', en: 'teen-workout' },
    subtitle: { sr: 'Treninzi za tinejdžere', en: 'Workouts for teenagers' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite treninge za tinejdžere u {city} — za snagu, pokretljivost i aktivnost bez pritiska.',
      en: 'Explore teen workouts in {city} — for strength, mobility and staying active without the pressure.',
    },
  },
  {
    id: 'riding',
    name: { sr: 'Jahanje', en: 'Horse riding' },
    slug: 'riding',
    slugs: { sr: 'jahanje', en: 'riding' },
    subtitle: { sr: 'Škole jahanja', en: 'Horse riding schools' },
    pageSubtitle: {
      sr: 'Istražite škole jahanja u {city} — za prirodu, povezanost sa konjima i miran ritam van grada.',
      en: 'Explore horse riding schools in {city} — for nature, a bond with horses and a calm rhythm away from city streets.',
    },
  },
  {
    id: 'folklore',
    name: { sr: 'Folklor', en: 'Folklore' },
    slug: 'folklore',
    slugs: { sr: 'folklor', en: 'folklore' },
    subtitle: { sr: 'Škole folklora', en: 'Folklore schools' },
    pageSubtitle: {
      sr: 'Istražite škole folklora u {city} — za tradiciju, igru, pesmu i druženje kroz narodne običaje.',
      en: 'Explore folklore schools in {city} — for tradition, dance, song and getting together through folk customs.',
    },
  },
  {
    id: 'dance',
    name: { sr: 'Ples', en: 'Dance' },
    slug: 'dance',
    slugs: { sr: 'ples', en: 'dance' },
    subtitle: { sr: 'Škole plesa', en: 'Dance schools' },
  },
  {
    id: 'music',
    name: { sr: 'Muzika', en: 'Music' },
    nameAccusative: 'muziku',
    slug: 'music',
    slugs: { sr: 'muzika', en: 'music' },
    subtitle: { sr: 'Muzičke škole', en: 'Music schools' },
    pageSubtitle: {
      sr: 'Istražite muzičke škole i radionice u {city} — od prvih nota do razvijanja muzičkog talenta.',
      en: 'Explore music schools and workshops in {city} — from the first notes to developing musical talent.',
    },
  },
  {
    id: 'art',
    name: { sr: 'Umetnost', en: 'Art' },
    nameAccusative: 'umetnost',
    slug: 'art',
    slugs: { sr: 'umetnost', en: 'art' },
    subtitle: { sr: 'Umetničke škole', en: 'Art schools' },
    pageSubtitle: {
      sr: 'Istražite umetničke škole i ateljee u {city} — za crtanje, slikanje i rad sa bojom i oblikom.',
      en: 'Explore art schools and studios in {city} — for drawing, painting and work with color and form.',
    },
  },
  {
    id: 'creative-writing',
    name: { sr: 'Kreativno pisanje', en: 'Creative writing' },
    nameAccusative: 'kreativno pisanje',
    slug: 'creative-writing',
    slugs: { sr: 'kreativno-pisanje', en: 'creative-writing' },
    subtitle: { sr: 'Kursevi kreativnog pisanja', en: 'Creative writing courses' },
    unit: 'course',
    pageSubtitle: {
      sr: 'Istražite kurseve kreativnog pisanja u {city} — za poeziju, prozu i radost stvaranja kroz reči.',
      en: 'Explore creative writing courses in {city} — for poetry, prose and the joy of creating through words.',
    },
  },
  {
    id: 'languages',
    name: { sr: 'Jezici', en: 'Languages' },
    nameAccusative: 'jezike',
    slug: 'languages',
    slugs: { sr: 'jezici', en: 'languages' },
    subtitle: { sr: 'Škole stranih jezika', en: 'Foreign language schools' },
    pageSubtitle: {
      sr: 'Istražite škole stranih jezika u {city} — za decu koja kroz igru i razgovor usvajaju novi jezik.',
      en: 'Explore foreign language schools in {city} — for children who acquire a new language through play and conversation.',
    },
  },
  {
    id: 'learning-support',
    name: { sr: 'Podrška učenju', en: 'Learning support' },
    nameAccusative: 'podršku učenju',
    slug: 'learning-support',
    slugs: { sr: 'podrska-ucenju', en: 'learning-support' },
    subtitle: { sr: 'Podrška učenju', en: 'Learning support' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite podršku učenju u {city} — priprema za ispite i pomoć sa školskim gradivom.',
      en: 'Explore learning support in {city} — exam prep and help with schoolwork.',
    },
  },
  {
    id: 'speech-development',
    name: { sr: 'Razvoj govora', en: 'Speech development' },
    nameAccusative: 'razvoj govora',
    slug: 'speech-development',
    slugs: { sr: 'razvoj-govora', en: 'speech-development' },
    subtitle: { sr: 'Razvoj govora', en: 'Speech development' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite programe za razvoj govora u {city} — podsticaj za jasnije izražavanje i sigurniju komunikaciju.',
      en: 'Explore speech development programs in {city} — encouragement for clearer expression and more confident communication.',
    },
  },
  {
    id: 'psychomotor-exercises',
    name: { sr: 'Psihomotorne vežbe', en: 'Psychomotor exercises' },
    nameAccusative: 'psihomotorne vežbe',
    slug: 'psychomotor-exercises',
    slugs: { sr: 'psihomotorne-vezbe', en: 'psychomotor-exercises' },
    subtitle: { sr: 'Psihomotorne vežbe', en: 'Psychomotor exercises' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite psihomotorne vežbe u {city} — individualan rad na motorici, ravnoteži i sigurnosti u pokretu.',
      en: 'Explore psychomotor exercises in {city} — individual work on motor skill, balance and confidence in movement.',
    },
  },
  {
    id: 'programming',
    name: { sr: 'Programiranje', en: 'Programming' },
    nameAccusative: 'programiranje',
    slug: 'programming',
    slugs: { sr: 'programiranje', en: 'programming' },
    subtitle: { sr: 'Škole programiranja', en: 'Programming schools' },
    pageSubtitle: {
      sr: 'Istražite škole programiranja u {city} — za kod, logiku i prve korake u informatici.',
      en: 'Explore programming schools in {city} — for code, logic and first steps in computer science.',
    },
  },
  {
    id: 'robotics',
    name: { sr: 'Robotika', en: 'Robotics' },
    nameAccusative: 'robotiku',
    slug: 'robotics',
    slugs: { sr: 'robotika', en: 'robotics' },
    subtitle: { sr: 'Škole robotike', en: 'Robotics schools' },
    pageSubtitle: {
      sr: 'Istražite škole robotike u {city} — za male inženjere i velike ideje.',
      en: 'Explore robotics schools in {city} — for young engineers and big ideas.',
    },
  },
  {
    id: 'science',
    name: { sr: 'Nauka', en: 'Science' },
    nameAccusative: 'nauku',
    slug: 'science',
    slugs: { sr: 'nauka', en: 'science' },
    subtitle: { sr: 'Naučni programi za decu', en: 'Science programs for children' },
    unit: 'program',
    pageSubtitle: {
      sr: 'Istražite naučne programe u {city} — za oglede, istraživanje i radoznalost.',
      en: 'Explore science programs in {city} — for experiments, discovery and curiosity.',
    },
  },
  {
    id: 'technology',
    name: { sr: 'Tehnologija', en: 'Technology' },
    slug: 'technology',
    slugs: { sr: 'tehnologija', en: 'technology' },
    subtitle: { sr: 'Tehnološki programi za decu', en: 'Technology programs for children' },
    unit: 'program',
  },
  {
    id: 'nature',
    name: { sr: 'Priroda', en: 'Nature' },
    slug: 'nature',
    slugs: { sr: 'priroda', en: 'nature' },
    subtitle: { sr: 'Programi na otvorenom', en: 'Outdoor programs' },
    unit: 'program',
  },
]

export const getCategoryBySlug = (slug: string) =>
  categories.find(
    (category) =>
      category.id === slug ||
      category.slug === slug ||
      category.slugs.sr === slug ||
      category.slugs.en === slug
  )

export const getCategoryUnit = (category: Category): CountUnit => category.unit ?? 'school'

export const getCategorySlug = (category: Category, lang: Lang) => category.slugs[lang]

/** Map a category id or either-language slug to the slug used in `targetLang` routes. */
export const localizeCategorySlug = (slug: string, targetLang: Lang) => {
  const category = getCategoryBySlug(slug)
  return category ? getCategorySlug(category, targetLang) : slug
}

export const getCategoryName = (category: Category, lang: Lang) =>
  getLocalizedText(category.name, lang, `category:${category.id}:name`)

export const getCategoryNameBySlug = (slug: string, lang: Lang) => {
  const category = getCategoryBySlug(slug)
  return category ? getCategoryName(category, lang) : slug
}

export const getCategoryNameAccusative = (category: Category, lang: Lang) => {
  if (lang === 'sr') {
    const value = category.nameAccusative ?? getCategoryName(category, lang)
    // Mid-phrase after „Nazad na …”: common nouns stay lowercase (not title case).
    return value.charAt(0).toLocaleLowerCase('sr-RS') + value.slice(1)
  }

  return getCategoryName(category, lang)
}

export const formatCategorySubtitle = (category: Category, city: string, lang: Lang) => {
  if (category.pageSubtitle) {
    const template = getLocalizedText(
      category.pageSubtitle,
      lang,
      `category:${category.id}:pageSubtitle`
    )

    if (!city) {
      return template
        .replace(' u {city}', '')
        .replace(' in {city}', '')
        .replace('{city}', '')
        .replace(/\s{2,}/g, ' ')
        .trim()
    }

    const cityText = lang === 'en' ? city : getCityLocative(city)
    return template.replace('{city}', cityText)
  }

  const subtitle = getLocalizedText(category.subtitle, lang, `category:${category.id}:subtitle`)

  if (!city) {
    return subtitle
  }

  const cityText = lang === 'en' ? city : getCityLocative(city)
  return lang === 'en' ? `${subtitle} in ${cityText}` : `${subtitle} u ${cityText}`
}
