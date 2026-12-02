/** Web-stream renderer, used by the prerender entry (works in Node 18+ without Node typings). */
declare module 'react-dom/server.browser' {
  export { renderToReadableStream } from 'react-dom/server'
}
