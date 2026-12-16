// Meta Pixel + Conversions API helpers.
// Each event gets one ID that is used by both the browser pixel and the
// server copy, so Meta counts it once ("deduplication").

import { hasMarketingConsent } from './consent';

const API_URL = 'https://brainvare-api.brainvare.workers.dev';

export function newMetaEventId(prefix) {
    const random = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return `${prefix}-${random}`;
}

function readCookie(name) {
    if (typeof document === 'undefined') return undefined;
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : undefined;
}

// Browser identifiers Meta uses to match server events to ad clicks.
// Returns undefined without marketing consent, so nothing is shared with Meta.
export function metaContext(eventId) {
    if (!hasMarketingConsent()) return undefined;
    return {
        consent: true,
        eventId,
        sourceUrl: typeof window !== 'undefined' ? window.location.href : undefined,
        fbp: readCookie('_fbp'),
        fbc: readCookie('_fbc'),
    };
}

// The pixel script loads after the page; wait briefly for fbq to exist.
function whenPixelReady(callback, tries = 30) {
    if (typeof window === 'undefined') return;
    if (typeof window.fbq === 'function') return callback(window.fbq);
    if (tries > 0) setTimeout(() => whenPixelReady(callback, tries - 1), 100);
}

export function trackBrowserEvent(eventName, eventId, params = {}) {
    whenPixelReady((fbq) => fbq('track', eventName, params, { eventID: eventId }));
}

// Page view: browser pixel + server copy with the same ID.
export function trackPageView() {
    const eventId = newMetaEventId('pv');
    trackBrowserEvent('PageView', eventId);
    // Server copy only with marketing consent (the pixel itself holds events while consent is revoked).
    if (!hasMarketingConsent()) return;
    // Give the pixel a moment to set the _fbp cookie before reading it.
    setTimeout(() => {
        const body = JSON.stringify({ eventName: 'PageView', ...metaContext(eventId) });
        fetch(`${API_URL}/meta/event`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
            keepalive: true,
        }).catch(() => {});
    }, 1500);
}
