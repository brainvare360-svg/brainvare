import Agency from '../../../src/views/Agency'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "About Brainvare | AI-First Creative Agency — Our Story & Team",
  description: "Meet the team behind Brainvare — rogue engineers, high-end designers, and strategic futurists building the post-digital reality. Founded by Arun AG and Anila G Nair in Kochi, Kerala.",
  path: '/about',
})

export default function AboutPage() {
  return <Agency />
}
