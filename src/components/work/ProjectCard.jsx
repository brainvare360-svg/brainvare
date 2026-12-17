import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

// Card art for projects with no image yet: the brand's own colours.
const PaletteArt = ({ project }) => {
    const [a, b, c] = project.colours.map((c) => c.hex);
    return (
        <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-10"
            style={{ background: `linear-gradient(135deg, ${b || a} 0%, ${a} 55%, ${c || a} 100%)` }}
        >
            {project.quote && (
                <p className="text-white/90 text-2xl md:text-3xl font-semibold leading-snug text-center max-w-sm">
                    “{project.quote}”
                </p>
            )}
            <div className="flex gap-2">
                {project.colours.map((col) => (
                    <span key={col.hex} className="w-8 h-8 rounded-full ring-2 ring-white/30" style={{ background: col.hex }} />
                ))}
            </div>
        </div>
    );
};

const ProjectCard = ({ project, priority = false }) => {
    const image = project.card || project.cover;
    return (
        <Link
            href={`/work/${project.slug}`}
            className="group flex flex-col h-full rounded-2xl overflow-hidden bg-neutral-950 border border-white/10 hover:border-white/25 transition-colors"
            aria-label={`${project.client} — ${project.category} case study`}
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
                {image ? (
                    <img
                        src={image}
                        alt={`${project.client} — ${project.category.toLowerCase()} work by Brainvare`}
                        width={1600}
                        height={1200}
                        loading={priority ? 'eager' : 'lazy'}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                ) : (
                    <PaletteArt project={project} />
                )}
            </div>
            <div className="flex flex-col flex-1 p-6 md:p-8">
                <div className="flex items-center gap-2 text-sm mb-3">
                    <span className="text-brand-red font-medium">{project.category}</span>
                    <span className="text-gray-600">·</span>
                    <span className="text-gray-400">{project.industry.split(' — ')[0]}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                    <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight">{project.client}</h3>
                    <span className="p-2.5 rounded-full border border-white/20 text-white group-hover:bg-white group-hover:text-black transition-colors shrink-0">
                        <ArrowUpRight className="w-5 h-5" />
                    </span>
                </div>
                <p className="text-gray-400 mt-3 leading-relaxed line-clamp-3">{project.summary}</p>
                <ul className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-white/10 mt-auto">
                    {project.services.slice(0, 5).map((s) => (
                        <li key={s} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 text-xs">{s}</li>
                    ))}
                </ul>
            </div>
        </Link>
    );
};

export default ProjectCard;
