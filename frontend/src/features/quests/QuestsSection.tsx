import { SectionHeading } from '../../components/ui/SectionHeading';
import { PixelCard } from '../../components/ui/PixelCard';
import { Badge } from '../../components/ui/Badge';
import { ExternalLink, Code2, Star } from 'lucide-react';
import { useState } from 'react';
import { quests, QUEST_CATEGORIES } from '../../data/quests';
import type { QuestCategory } from '../../data/types';

type Filter = 'All Classes' | QuestCategory;
const FILTERS: Filter[] = ['All Classes', ...QUEST_CATEGORIES];

const linkButton =
    'relative inline-flex items-center justify-center gap-2 font-pixel text-[10px] md:text-xs uppercase px-4 py-3 md:px-6 md:py-4 transition-all duration-200 active:translate-y-1 pixel-corners';

export function QuestsSection() {
    const [filter, setFilter] = useState<Filter>('All Classes');

    const filteredQuests =
        filter === 'All Classes' ? quests : quests.filter((quest) => quest.categories.includes(filter));

    return (
        <section id="quests" className="py-20">
            <SectionHeading
                title="Active Quests"
                subtitle="Browse the mission logs below to view completed contracts and side projects."
            />

            <div className="flex gap-6 mb-12 border-b-2 border-dark-emerald/50 pb-4 overflow-x-auto no-scrollbar">
                {FILTERS.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        aria-pressed={filter === cat}
                        className={`font-pixel text-xs pb-2 whitespace-nowrap px-2 ${filter === cat
                            ? 'text-neon-green border-b-2 border-neon-green'
                            : 'text-gray-500 hover:text-gray-300'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="space-y-12">
                {filteredQuests.map((quest) => (
                    <PixelCard key={quest.id} className="p-0 overflow-hidden flex flex-col lg:flex-row group">

                        {/* Project Image Area */}
                        <div className="lg:w-2/5 h-64 lg:h-auto relative overflow-hidden bg-black">
                            <img
                                src={quest.image}
                                alt={quest.imageAlt}
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-80"
                            />
                            <div className="absolute top-4 left-4 bg-black border-2 border-neon-green px-3 py-1 font-pixel text-[10px] text-neon-green z-10 pixel-corners">
                                {quest.categories.join(' · ')}
                            </div>
                            {/* Scanline over image */}
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
                        </div>

                        {/* Project Details */}
                        <div className="lg:w-3/5 p-6 md:p-8 flex flex-col justify-between relative">
                            <div className="absolute top-6 right-6">
                                <Star className="w-5 h-5 text-neon-green fill-neon-green" aria-hidden="true" />
                            </div>

                            <div>
                                <div className="font-vt323 text-gray-400 text-lg mb-2">
                                    EST. {quest.year}
                                    {quest.context && <> | <span className="text-neon-green">{quest.context}</span></>}
                                </div>

                                <h3 className="font-pixel text-2xl md:text-3xl text-white mb-2 group-hover:text-neon-green transition-colors">
                                    {quest.title}
                                </h3>
                                <p className="font-vt323 text-xl text-gray-400 mb-4">{quest.subtitle}</p>

                                <p className="font-sans text-gray-300 mb-6 leading-relaxed max-w-2xl">
                                    {quest.description}
                                </p>

                                <div className="flex flex-wrap gap-3 mb-8">
                                    {quest.tags.map((tag) => (
                                        <Badge key={tag} variant="equipped">{tag}</Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4 mt-auto">
                                {quest.demoUrl && (
                                    <a href={quest.demoUrl} target="_blank" rel="noreferrer" className={`${linkButton} bg-neon-green text-black hover:bg-white`}>
                                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                        Live Demo
                                    </a>
                                )}
                                <a href={quest.repoUrl} target="_blank" rel="noreferrer" className={`${linkButton} bg-transparent text-white border-2 border-gray-600 hover:border-white hover:text-neon-green`}>
                                    <Code2 className="w-4 h-4" aria-hidden="true" />
                                    Repo
                                    <span className="sr-only">for {quest.title} (opens GitHub)</span>
                                </a>
                            </div>
                        </div>

                    </PixelCard>
                ))}
            </div>

            <div className="mt-16 flex justify-center items-center gap-6 font-pixel text-xs">
                <button className="w-10 h-10 border-2 border-gray-700 flex items-center justify-center text-gray-500 hover:border-neon-green hover:text-neon-green transition-colors pixel-corners">&lt;</button>
                <div className="text-gray-400">LEVEL <span className="text-neon-green">1</span> / 5</div>
                <button className="w-10 h-10 border-2 border-gray-700 flex items-center justify-center text-white hover:border-neon-green hover:text-neon-green transition-colors pixel-corners">&gt;</button>
            </div>
        </section>
    );
}
