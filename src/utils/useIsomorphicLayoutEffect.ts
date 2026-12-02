import { useEffect, useLayoutEffect } from 'react'

/** useLayoutEffect in the browser, useEffect during prerender (where neither runs, but only this one is silent). */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
