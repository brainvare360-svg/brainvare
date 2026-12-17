import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { projects } from '../data/projects';

const Swatch = ({ colour }) => (
    <div className="flex items-center gap-3">
        <span className="w-12 h-12 rounded-xl border border-white/10 shrink-0" style={{ background: colour.hex }} />
        <div>
            <p className="text-white text-sm font-medium">{colour.name}</p>
            <p className="text-gray-500 text-xs font-mono uppercase">{colour.hex}</p>
        </div>
    </div>
);

const CaseStudy = ({ project }) => {
    const index = projects.findIndex((p) => p.slug === project.slug);
    const next = projects[(index + 1) % projects.length];
    const [a, b, c] = project.colours.map((x) => x.hex);

    return (
        <article className="bg-black min-h-screen pt-28 md:pt-36 pb-24">
            <div className="container mx-auto px-4 md:px-6 max-w-6xl">
                <Link href="/work" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm mb-10">
                    <ArrowLeft className="w-4 h-4" /> All work
                </Link>

                <header className="mb-12 md:mb-16">
                    <span className="text-brand-red font-medium">{project.category}</span>
                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tighter text-white mt-3 mb-6">
                        {project.client}
                        {project.tagline && <span className="block text-2xl md:text-3xl text-gray-400 font-medium tracking-normal mt-3">{project.tagline}</span>}
                    </h1>
                    <p className="text-lg md:text-2xl text-gray-300 max-w-3xl leading-relaxed">{project.summary}</p>
                </header>

                <div className="rounded-3xl overflow-hidden mb-16 md:mb-24 bg-neutral-900">
                    {project.cover ? (
                        <img src={project.cover} alt={`${project.client} — ${project.category.toLowerCase()} work by Brainvare`} width={1600} height={1200} className="w-full h-auto max-h-[80vh] object-contain mx-auto" />
                    ) : (
                        <div className="aspect-[16/9] flex items-center justify-center p-8" style={{ background: `linear-gradient(135deg, ${b || a} 0%, ${a} 55%, ${c || a} 100%)` }}>
                            <p className="text-white text-3xl md:text-6xl font-bold tracking-tight text-center max-w-4xl leading-tight">“{project.quote}”</p>
                        </div>
                    )}
                </div>

                <section className="grid md:grid-cols-3 gap-10 md:gap-16 mb-16 md:mb-24">
                    <dl className="space-y-6 text-sm">
                        <div><dt className="text-gray-500 mb-1">Client</dt><dd className="text-white">{project.client}{project.owner ? ` · ${project.owner}` : ''}</dd></div>
                        <div><dt className="text-gray-500 mb-1">Industry</dt><dd className="text-white">{project.industry}</dd></div>
                        {project.location && (
                            <div><dt className="text-gray-500 mb-1">Location</dt><dd className="text-white">{project.location}</dd></div>
                        )}
                        {project.link && (
                            <div><dt className="text-gray-500 mb-1">Website</dt><dd><a href={project.link} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 decoration-brand-red hover:text-brand-red transition-colors">{project.link.replace(/^https?:\/\//, '')} ↗</a></dd></div>
                        )}
                        <div>
                            <dt className="text-gray-500 mb-2">Services</dt>
                            <dd className="flex flex-wrap gap-2">
                                {project.services.map((s) => (
                                    <span key={s} className="px-3 py-1 rounded-full border border-white/15 text-gray-300 text-xs">{s}</span>
                                ))}
                            </dd>
                        </div>
                    </dl>
                    <div className="md:col-span-2 space-y-10">
                        <div>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">The brief</h2>
                            <p className="text-gray-400 text-lg leading-relaxed">{project.challenge}</p>
                        </div>
                        <div>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Our approach</h2>
                            <p className="text-gray-400 text-lg leading-relaxed">{project.approach}</p>
                        </div>
                        {project.pillars && (
                            <div className="flex flex-wrap gap-2">
                                {project.pillars.map((p) => (
                                    <span key={p} className="px-4 py-2 rounded-full bg-white/5 text-white text-sm">{p}</span>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                <section className="grid md:grid-cols-2 gap-10 md:gap-16 mb-16 md:mb-24 p-8 md:p-12 rounded-3xl bg-white/[0.03] border border-white/10">
                    <div>
                        <h2 className="text-xl font-bold text-white mb-6">What we delivered</h2>
                        <ul className="space-y-3">
                            {project.deliverables.map((d) => (
                                <li key={d} className="flex gap-3 text-gray-300"><span className="text-brand-red mt-1">●</span><span>{d}</span></li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white mb-6">Colour palette</h2>
                        <div className="grid grid-cols-2 gap-5 mb-10">
                            {project.colours.map((c) => <Swatch key={c.hex} colour={c} />)}
                        </div>
                        {project.fonts && (
                            <>
                                <h2 className="text-xl font-bold text-white mb-4">Typography</h2>
                                <p className="text-gray-300">{project.fonts.join(' · ')}</p>
                            </>
                        )}
                    </div>
                </section>

                {project.gallery.length > 0 && (
                    <section className="mb-16 md:mb-24">
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">The work</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            {project.gallery.map((g) => (
                                <figure key={g.src} className={g.wide ? 'md:col-span-2' : ''}>
                                    <div className="rounded-2xl overflow-hidden bg-neutral-900 flex items-center justify-center">
                                        <img src={g.src} alt={`${project.client} — ${g.caption}`} loading="lazy" className="w-full h-auto max-h-[75vh] object-contain" />
                                    </div>
                                    <figcaption className="text-gray-500 text-sm mt-3">{g.caption}</figcaption>
                                </figure>
                            ))}
                        </div>
                    </section>
                )}

                <section className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center border-t border-white/10 pt-12">
                    <div>
                        <p className="text-gray-500 text-sm mb-1">Next project</p>
                        <Link href={`/work/${next.slug}`} className="group inline-flex items-center gap-2 text-2xl md:text-3xl font-bold text-white hover:text-brand-red transition-colors">
                            {next.client} <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </Link>
                    </div>
                    <Link href="/#contact" className="px-8 py-4 rounded-full bg-brand-red text-white font-semibold hover:opacity-90 transition-opacity">
                        Start your brand
                    </Link>
                </section>
            </div>
        </article>
    );
};

export default CaseStudy;
