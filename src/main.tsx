import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './fonts.css'
import './global.css'
import './responsive.css'

const preloadReloadKey = 'kk-preload-reload'

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()

  if (sessionStorage.getItem(preloadReloadKey) === '1') {
    return
  }

  sessionStorage.setItem(preloadReloadKey, '1')
  window.location.reload()
})

window.setTimeout(() => {
  sessionStorage.removeItem(preloadReloadKey)
}, 10000)

const rootElement = document.getElementById('root')!
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// Prerendered pages are hydrated. A query string (filters, ?grad=…, utm_…) can change what the page shows,
// so then the static HTML is replaced by a fresh render instead of being hydrated.
if (rootElement.hasChildNodes() && !window.location.search) {
  ReactDOM.hydrateRoot(rootElement, app)
} else {
  rootElement.textContent = ''
  ReactDOM.createRoot(rootElement).render(app)
}

