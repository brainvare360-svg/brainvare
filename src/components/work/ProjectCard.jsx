import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

// Card art for projects with no image yet: the brand's own colours.
const PaletteArt = ({ project }) => {
    const [a, b, c] = project.colours.map((c) => c.hex);
    return (
        <div
            className="absolute inset-0 flex items-center justify-center p-10"
            style={{ background: `linear-gradient(135deg, ${b || a} 0%, ${a} 55%, ${c || a} 100%)` }}
        >
            {project.quote && (
                <p className="text-white/90 text-2xl md:text-3xl font-semibold leading-snug text-center max-w-sm">
                    “{project.quote}”
                </p>
            )}
        </div>
    );
};

const ProjectCard = ({ project, priority = false }) => {
    const image = project.card || project.cover;
    return (
        <Link
            href={`/work/${project.slug}`}
            className="group relative block aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-900"
            aria-label={`${project.client} — ${project.category} case study`}
        >
            {image ? (
                <img
                    src={image}
                    alt={`${project.client} ${project.category.toLowerCase()} by Brainvare`}
                    width={800}
                    height={600}
                    loading={priority ? 'eager' : 'lazy'}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
            ) : (
                <PaletteArt project={project} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent z-10" />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 z-20">
                <div className="flex justify-between items-end gap-4">
                    <div>
                        <span className="text-brand-red font-medium mb-1 md:mb-2 block text-sm md:text-base">{project.category}</span>
                        <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">{project.client}</h3>
                        <p className="text-gray-300 text-sm mt-1 hidden sm:block">{project.industry}</p>
                    </div>
                    <div className="p-3 bg-white text-black rounded-full opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <ArrowUpRight className="w-6 h-6" />
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ProjectCard;
