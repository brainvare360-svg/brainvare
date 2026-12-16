'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getConsent, saveConsent, OPEN_SETTINGS_EVENT } from '../../src/lib/consent'

const Toggle = ({ checked, onChange, label, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors ${
      checked ? 'bg-brand-red' : 'bg-white/20'
    } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
  >
    <span
      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0.5'
      }`}
    />
  </button>
)

// Cookie consent banner: shown until the visitor chooses; reopened from the
// footer's "Cookie settings" link.
export default function CookieConsent() {
  const [open, setOpen] = useState(false)
  const [customise, setCustomise] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    // Open after the page has painted, so the banner never delays the first view.
    const timer = getConsent() ? null : setTimeout(() => setOpen(true), 600)
    const reopen = () => {
      const c = getConsent()
      setAnalytics(!!c?.analytics)
      setMarketing(!!c?.marketing)
      setCustomise(true)
      setOpen(true)
    }
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen)
    return () => {
      if (timer) clearTimeout(timer)
      window.removeEventListener(OPEN_SETTINGS_EVENT, reopen)
    }
  }, [])

  if (!open) return null

  const choose = (value) => {
    saveConsent(value)
    setOpen(false)
    setCustomise(false)
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 md:right-auto md:max-w-md z-[90] rounded-2xl border border-white/10 bg-[#111]/95 backdrop-blur-xl p-5 md:p-6 shadow-2xl text-white"
    >
      <h2 className="text-base font-bold mb-2">We use cookies</h2>
      <p className="text-sm text-gray-300 leading-relaxed">
        We use cookies to understand how our site is used and to measure our ads. You choose what to allow.
        See our{' '}
        <Link href="/privacy" className="text-brand-red hover:underline">Privacy Policy</Link>.
      </p>

      {customise && (
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Essential</p>
              <p className="text-xs text-gray-400">Needed for the site and chat to work. Always on.</p>
            </div>
            <Toggle checked disabled onChange={() => {}} label="Essential cookies" />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Analytics</p>
              <p className="text-xs text-gray-400">Google Analytics: which pages people visit, so we can improve the site.</p>
            </div>
            <Toggle checked={analytics} onChange={setAnalytics} label="Analytics cookies" />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Marketing</p>
              <p className="text-xs text-gray-400">Meta Pixel and Conversions API: measure and improve our ads on Facebook and Instagram.</p>
            </div>
            <Toggle checked={marketing} onChange={setMarketing} label="Marketing cookies" />
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {customise ? (
          <button
            type="button"
            onClick={() => choose({ analytics, marketing })}
            className="flex-1 min-w-[120px] rounded-full bg-brand-red px-4 py-2.5 text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            Save choices
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCustomise(true)}
            className="flex-1 min-w-[120px] rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold hover:bg-white/10 transition-colors"
          >
            Customise
          </button>
        )}
        <button
          type="button"
          onClick={() => choose({ analytics: false, marketing: false })}
          className="flex-1 min-w-[120px] rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold hover:bg-white/10 transition-colors"
        >
          Reject all
        </button>
        <button
          type="button"
          onClick={() => choose({ analytics: true, marketing: true })}
          className="flex-1 min-w-[120px] rounded-full bg-white text-black px-4 py-2.5 text-sm font-semibold hover:bg-gray-200 transition-colors"
        >
          Accept all
        </button>
      </div>
    </div>
  )
}
