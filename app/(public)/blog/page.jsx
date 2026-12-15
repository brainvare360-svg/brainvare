import BlogList from '../../../src/views/BlogList'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "AI Marketing Blog | Expert Insights & Strategies — Brainvare",
  description: "Explore expert insights on AI tools in marketing, SEO strategies, content automation, and digital growth. In-depth guides from Kerala's leading AI-first creative studio.",
  path: '/blog',
})

export default function BlogPage() {
  return <BlogList />
}
