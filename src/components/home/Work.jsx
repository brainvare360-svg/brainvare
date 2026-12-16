'use client'

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import ProjectCard from '../work/ProjectCard';
import { projects } from '../../data/projects';

// The home page shows the first four case studies; /work shows them all.
const featured = projects.slice(0, 4);

const ParallaxColumn = ({ children }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
    return (
        <motion.div ref={ref} style={{ y }} className="flex flex-col gap-12 mt-12">
            {children}
        </motion.div>
    );
};

const Work = () => {
    return (
        <section id="work" className="py-16 md:py-24 lg:py-32 bg-black">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-12 lg:mb-16 gap-4">
                    <div className="max-w-2xl">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tighter mb-2 md:mb-4 text-white">Selected Work</h2>
                        <p className="text-gray-400 text-sm md:text-base">
                            Real brands we’ve built — identities, guidelines and everything they touch.
                        </p>
                    </div>
                    <Link href="/work" className="hidden md:flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        See all projects <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </Link>
                </div>

                <div className="hidden md:grid grid-cols-2 gap-8 items-start">
                    <div className="flex flex-col gap-12">
                        {featured.filter((_, i) => i % 2 === 0).map((project) => (
                            <ProjectCard key={project.slug} project={project} />
                        ))}
                    </div>
                    <ParallaxColumn>
                        {featured.filter((_, i) => i % 2 === 1).map((project) => (
                            <ProjectCard key={project.slug} project={project} />
                        ))}
                    </ParallaxColumn>
                </div>

                <div className="grid md:hidden grid-cols-1 gap-8">
                    {featured.map((project) => (
                        <ProjectCard key={project.slug} project={project} />
                    ))}
                </div>

                <div className="mt-12 text-center md:hidden">
                    <Link href="/work" className="flex items-center justify-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        See all projects <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default Work;
