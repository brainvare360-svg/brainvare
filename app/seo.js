// Per-page SEO metadata. Each page gets its own title, description and a
// canonical URL pointing at itself, so Google indexes it as its own page
// instead of treating it as a duplicate of the home page.

export const SITE_URL = 'https://www.brainvare.com'

export function pageMetadata({ title, description, path = '/', type = 'website', image = '/logo.png', extra = {} }) {
  const url = `${SITE_URL}${path === '/' ? '/' : path}`
  return {
    // Titles below already include the brand, so skip the layout's "%s | Brainvare" template.
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: 'Brainvare',
      locale: 'en_US',
      images: [{ url: image }],
      ...extra.openGraph,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    ...(extra.other ? { other: extra.other } : {}),
  }
}
