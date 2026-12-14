/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EMAILJS_SERVICE_ID?: string
  readonly VITE_EMAILJS_TEMPLATE_ID?: string
  readonly VITE_EMAILJS_PUBLIC_KEY?: string
  readonly VITE_CARTO_API_KEY?: string
}


declare module '*?school' {
  const image: import('./data/schoolCategories/types').SchoolImage
  export default image
}
