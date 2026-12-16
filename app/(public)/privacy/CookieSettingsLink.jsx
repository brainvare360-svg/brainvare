'use client'

import { openCookieSettings } from '../../../src/lib/consent'

export default function CookieSettingsLink({ children = 'Cookie settings' }) {
  return (
    <button type="button" onClick={openCookieSettings} className="text-brand-red hover:underline">
      {children}
    </button>
  )
}
