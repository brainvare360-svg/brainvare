import Careers from '../../../src/views/Careers'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata({
  title: "Careers at Brainvare | Join Our AI-First Creative Team",
  description: "Join Brainvare — we're hiring talented designers, engineers, and strategists passionate about AI, video production, and cutting-edge technology. Explore open positions in Kochi, Kerala.",
  path: '/careers',
})

export default function CareersPage() {
  return <Careers />
}
