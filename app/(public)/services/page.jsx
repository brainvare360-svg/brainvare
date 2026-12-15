import Services from '../../../src/views/Services'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "AI-Powered Services | Strategy, Development & Marketing — Brainvare",
  description: "Explore Brainvare's full-stack AI services: strategic consulting, custom LLM integration, RAG systems, Next.js development, React Native apps, SEO, AEO, and performance marketing.",
  path: '/services',
})

export default function ServicesPage() {
  return <Services />
}
