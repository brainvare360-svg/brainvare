import { notFound } from 'next/navigation'
import { projects, getProject } from '../../../../src/data/projects'
import CaseStudy from '../../../../src/views/CaseStudy'
import { pageMetadata } from '../../../seo'

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  return pageMetadata({
    title: `${project.client} — ${project.category} Case Study | Brainvare`,
    description: project.summary,
    path: `/work/${project.slug}`,
    image: project.cover || project.card || '/logo.png',
  })
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()
  return <CaseStudy project={project} />
}
