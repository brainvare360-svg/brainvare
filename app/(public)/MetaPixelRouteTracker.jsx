'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// The base pixel tracks the first PageView; this tracks in-app route changes.
export default function MetaPixelRouteTracker() {
  const pathname = usePathname()
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', 'PageView')
    }
  }, [pathname])

  return null
}
