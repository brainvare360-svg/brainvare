'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { trackPageView } from '../../src/lib/metaPixel'

// Sends a PageView (browser pixel + Conversions API) on first load and on
// every in-app route change.
export default function MetaPixelRouteTracker() {
  const pathname = usePathname()

  useEffect(() => {
    trackPageView()
  }, [pathname])

  return null
}
