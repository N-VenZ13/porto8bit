import { SectionHeading } from '../../components/ui/SectionHeading';
import { PixelCard } from '../../components/ui/PixelCard';
import { Badge } from '../../components/ui/Badge';
import { ExternalLink, Code2, Star } from 'lucide-react';
import { useRef, useState } from 'react';
import { profile } from '../../data/profile';
import { quests, QUEST_CATEGORIES } from '../../data/quests';
import type { QuestCategory } from '../../data/types';

type Filter = 'All Classes' | QuestCategory;
const FILTERS: Filter[] = ['All Classes', ...QUEST_CATEGORIES];
const QUESTS_PER_LEVEL = 2;

const linkButton =
    'relative inline-flex items-center justify-center gap-2 font-pixel text-[10px] md:text-xs uppercase px-4 py-3 md:px-6 md:py-4 transition-all duration-200 active:translate-y-1 pixel-corners';

export function QuestsSection() {
    const [filter, setFilter] = useState<Filter>('All Classes');
    const [level, setLevel] = useState(1);
    const sectionRef = useRef<HTMLElement>(null);

    const filteredQuests =
        filter === 'All Classes' ? quests : quests.filter((quest) => quest.categories.includes(filter));
    const totalLevels = Math.max(1, Math.ceil(filteredQuests.length / QUESTS_PER_LEVEL));
    const visibleQuests = filteredQuests.slice((level - 1) * QUESTS_PER_LEVEL, level * QUESTS_PER_LEVEL);

    const selectFilter = (next: Filter) => {
        setFilter(next);
        setLevel(1);
    };

    const goToLevel = (next: number) => {
        setLevel(next);
        sectionRef.current?.scrollIntoView({ block: 'start' });
    };

    return (
        <section id="quests" ref={sectionRef} className="py-20 scroll-mt-24">
            <SectionHeading
                title="Active Quests"
                subtitle="Browse the mission logs below to view completed contracts and side projects."
            />

            <div className="flex flex-wrap gap-x-4 gap-y-2 md:gap-6 mb-12 border-b-2 border-dark-emerald/50 pb-4">
                {FILTERS.map(cat => (
                    <button
                        key={cat}
                        onClick={() => selectFilter(cat)}
                        aria-pressed={filter === cat}
                        className={`font-pixel text-xs py-3 whitespace-nowrap px-2 ${filter === cat
                            ? 'text-neon-green border-b-2 border-neon-green'
                            : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="space-y-12">
                {visibleQuests.map((quest) => (
                    <PixelCard key={quest.id} data-explore-area="quest" data-explore-label={`Open ${quest.title}`} className="p-0 overflow-hidden flex flex-col lg:flex-row group">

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

            {totalLevels > 1 && (
                <nav aria-label="Quest pages" className="mt-16 flex justify-center items-center gap-6 font-pixel text-xs">
                    <button
                        type="button"
                        onClick={() => goToLevel(level - 1)}
                        disabled={level === 1}
                        aria-label="Previous level"
                        className="w-10 h-10 border-2 border-gray-600 flex items-center justify-center text-white hover:border-neon-green hover:text-neon-green transition-colors pixel-corners disabled:opacity-30 disabled:pointer-events-none"
                    >
                        &lt;
                    </button>
                    <div className="text-gray-300" aria-live="polite">
                        LEVEL <span className="text-neon-green">{level}</span> / {totalLevels}
                    </div>
                    <button
                        type="button"
                        onClick={() => goToLevel(level + 1)}
                        disabled={level === totalLevels}
                        aria-label="Next level"
                        className="w-10 h-10 border-2 border-gray-600 flex items-center justify-center text-white hover:border-neon-green hover:text-neon-green transition-colors pixel-corners disabled:opacity-30 disabled:pointer-events-none"
                    >
                        &gt;
                    </button>
                </nav>
            )}

            <div className="mt-12 flex justify-center">
                <a
                    href={`${profile.github}?tab=repositories`}
                    target="_blank"
                    rel="noreferrer"
                    className={`${linkButton} bg-transparent text-white border-2 border-gray-600 hover:border-white hover:text-neon-green`}
                >
                    <Code2 className="w-4 h-4" aria-hidden="true" />
                    View all repositories
                    <span className="sr-only">(opens GitHub)</span>
                </a>
            </div>
        </section>
    );
}
