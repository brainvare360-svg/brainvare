import Work from '../../../src/views/Work'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "Our Work | Branding & Marketing Case Studies — Brainvare",
  description: "Real Brainvare client work: Smita Memorial Hospital’s website and growth marketing, plus brand identities for Highstreet Cinemas, Sabine Hospitals, Paars Clothing, Kaka, Nouria for Health, Seaside Stories, Dr Beema Clinic and Lilac Diagnostics.",
  path: '/work',
})

export default function WorkPage() {
  return <Work />
}
