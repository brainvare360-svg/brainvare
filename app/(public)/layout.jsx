import Script from 'next/script'
import MetaPixelRouteTracker from './MetaPixelRouteTracker'
import CookieConsent from './CookieConsent'

// Google Tag Manager container for www.brainvare.com (loads GA4 G-9LEGVC68QT).
// Lives in the public layout so /admin pages are not tracked.
const GTM_ID = 'GTM-KXGHQ9G4'
// Meta (Facebook) Pixel for ads tracking.
const META_PIXEL_ID = '1500810258860526'
// Must match CONSENT_KEY in src/lib/consent.js.
const CONSENT_KEY = 'bv_consent_v1'

// Reads the visitor's saved choice; nothing is allowed until they choose.
const readConsent = `var __c={};try{__c=JSON.parse(localStorage.getItem('${CONSENT_KEY}'))||{};}catch(e){}`

export default function PublicLayout({ children }) {
  return (
    <>
      {/* Google Consent Mode v2: everything denied by default, then the saved choice. Runs before GTM loads. */}
      <Script id="gtm" strategy="afterInteractive">
        {`${readConsent}
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
if(__c.ts){gtag('consent','update',{analytics_storage:__c.analytics?'granted':'denied',ad_storage:__c.marketing?'granted':'denied',ad_user_data:__c.marketing?'granted':'denied',ad_personalization:__c.marketing?'granted':'denied'});}
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      {/* Meta Pixel: consent is revoked until the visitor allows marketing cookies. */}
      <Script id="meta-pixel" strategy="afterInteractive">
        {`${readConsent}
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('consent', __c.marketing ? 'grant' : 'revoke');
fbq('init', '${META_PIXEL_ID}');`}
      </Script>
      <MetaPixelRouteTracker />
      <CookieConsent />
      {/* Varthaanam website chat. Loads when the browser is idle so it doesn't slow the page. */}
      <Script
        id="varthaanam-chat"
        src="https://chat.varthaanam.com/v1/loader.js"
        data-site="wk_53bd304ff76ab282cb671efe208dd68a"
        strategy="lazyOnload"
      />
      {children}
    </>
  )
}
