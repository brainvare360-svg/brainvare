import HomeClient from './HomeClient'
import { pageMetadata } from '../seo'

export const metadata = pageMetadata({
  title: 'Brainvare | AI-First Creative & Production Studio',
  description: 'AI-first creative studio in Kochi, Kerala. We blend AI, design & technology to scale brands — web development, SEO & performance marketing.',
  path: '/',
})

export default function HomePage() {
  return <HomeClient />
}
