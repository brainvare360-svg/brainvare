import Work from '../../../src/views/Work'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "Our Work | AI-Driven Projects & Case Studies — Brainvare",
  description: "Explore Brainvare's portfolio of AI-driven projects — web development, brand identity, app design, and AI solutions. See how we've transformed businesses with cutting-edge technology.",
  path: '/work',
})

export default function WorkPage() {
  return <Work />
}
