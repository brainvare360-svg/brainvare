'use client'

import React from 'react';
import SEOHead from '../components/SEOHead';
import ProjectCard from '../components/work/ProjectCard';
import { projects } from '../data/projects';

const Work = () => {
    return (
        <>
            <SEOHead
                title="Our Work | Branding & Marketing Case Studies — Brainvare"
                description="Real Brainvare client work: Smita Memorial Hospital’s brand, website and growth marketing, SendKard for Aster MIMS, plus brand identities for Highstreet Cinemas, Sabine Hospitals, Paars Clothing, Kaka, Nouria for Health, Seaside Stories, Dr Beema Clinic and Lilac Diagnostics."
                canonical="https://www.brainvare.com/work"
                keywords="branding agency Kerala, brand identity case study, logo design Kerala, brand guidelines, hospital branding, cinema branding"
                breadcrumbs={[
                    { name: 'Home', url: 'https://www.brainvare.com/' },
                    { name: 'Work', url: 'https://www.brainvare.com/work' }
                ]}
                customSchema={{
                    "@context": "https://schema.org",
                    "@type": "CollectionPage",
                    "name": "Selected Work — Brainvare",
                    "description": "Brand identity and marketing case studies by Brainvare",
                    "url": "https://www.brainvare.com/work",
                    "hasPart": projects.map((p) => ({
                        "@type": "CreativeWork",
                        "name": `${p.client} — ${p.category}`,
                        "url": `https://www.brainvare.com/work/${p.slug}`
                    }))
                }}
            />
            <section id="work" className="py-32 bg-black min-h-screen">
                <div className="container mx-auto px-6">
                    <div className="max-w-2xl mb-16">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 text-white">Selected Work</h1>
                        <p className="text-gray-400">
                            Websites, growth marketing and brand identities — and the real-world pieces that bring them to life — for hospitals, cinemas, fashion, jewellery and healthcare platforms.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {projects.map((project, i) => (
                            <ProjectCard key={project.slug} project={project} priority={i < 2} />
                        ))}
                    </div>

                    <div id="clients" className="mt-32 border-t border-white/10 pt-16 scroll-mt-28">
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">Client roster</h2>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                            {projects.map((p) => (
                                <li key={p.slug} className="flex justify-between border-b border-white/10 pb-4">
                                    <a href={`/work/${p.slug}`} className="text-white hover:text-brand-red transition-colors">{p.client}</a>
                                    <span className="text-gray-500 text-sm">{p.industry.split(' — ')[0]}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Work;
