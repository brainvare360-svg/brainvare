import Work from '../../../src/views/Work'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "Our Work | Branding & Marketing Case Studies — Brainvare",
  description: "Real Brainvare client work: brand identities and guidelines for Highstreet Cinemas, Sabine Hospitals, Paars Clothing, Kaka and Nouria for Health.",
  path: '/work',
})

export default function WorkPage() {
  return <Work />
}
