// Visitor cookie consent, stored in the browser.
//   analytics → Google Analytics (via Tag Manager)
//   marketing → Meta Pixel, Conversions API, Google ads signals
// Until the visitor chooses, both are off.

export const CONSENT_KEY = 'bv_consent_v1'
export const CONSENT_EVENT = 'bv:consent-changed'
export const OPEN_SETTINGS_EVENT = 'bv:open-cookie-settings'

export function getConsent() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const c = JSON.parse(raw)
    return { analytics: !!c.analytics, marketing: !!c.marketing, ts: c.ts }
  } catch {
    return null
  }
}

export function hasMarketingConsent() {
  return !!getConsent()?.marketing
}

function applyToTags({ analytics, marketing }) {
  const w = window
  w.dataLayer = w.dataLayer || []
  // Google Consent Mode v2. Must be pushed as an `arguments` object, like gtag().
  function gtag() { w.dataLayer.push(arguments) }
  gtag('consent', 'update', {
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied',
  })
  w.dataLayer.push({ event: 'consent_update' })
  if (typeof w.fbq === 'function') w.fbq('consent', marketing ? 'grant' : 'revoke')
}

export function saveConsent({ analytics, marketing }) {
  const value = { analytics: !!analytics, marketing: !!marketing, ts: new Date().toISOString() }
  window.localStorage.setItem(CONSENT_KEY, JSON.stringify(value))
  applyToTags(value)
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }))
  return value
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))
}
