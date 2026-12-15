import { blogPosts } from '../../../../src/data/blogPosts'
import { pageMetadata } from '../../../seo'

export function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }))
}

// Each post gets its own title, description and canonical URL.
export async function generateMetadata({ params }) {
  const { slug } = await params
  const post = blogPosts.find((p) => p.slug === slug)
  if (!post) return {}
  return pageMetadata({
    title: post.metaTitle || `${post.title} — Brainvare`,
    description: post.metaDescription,
    path: `/blog/${post.slug}`,
    type: 'article',
    image: post.image || post.coverImage || '/logo.png',
    extra: {
      openGraph: {
        publishedTime: post.publishDate,
        authors: post.author ? [post.author] : undefined,
        tags: post.tags,
      },
    },
  })
}

export default function BlogSlugLayout({ children }) {
  return children
}
