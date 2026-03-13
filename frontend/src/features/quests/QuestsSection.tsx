import { SectionHeading } from '../../components/ui/SectionHeading';
import { PixelCard } from '../../components/ui/PixelCard';
import { PixelButton } from '../../components/ui/PixelButton';
import { Badge } from '../../components/ui/Badge';
import { Eye, Code2, Lock, Star, Moon } from 'lucide-react';

import { useEffect, useState } from 'react';
import api from '../../utils/api';

const getIconComponent = (iconName: string) => {
    switch (iconName) {
        case 'Star': return <Star className="w-5 h-5 text-neon-green fill-neon-green" />;
        case 'Moon': return <Moon className="w-5 h-5 text-yellow-500 fill-yellow-500" />;
        default: return <Star className="w-5 h-5 text-neon-green fill-neon-green" />;
    }
};

const getDirectImageUrl = (url: string) => {
    if (!url) return '';
    // If it's a standard google drive view link
    const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)\//);
    if (driveMatch && driveMatch[1]) {
        return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w800`;
    }
    // If it's already an ID-based google drive link but maybe missing thumbnail formatting
    const ucMatch = url.match(/id=([a-zA-Z0-9_-]+)/);
    if (url.includes('drive.google.com') && ucMatch && ucMatch[1]) {
        return `https://drive.google.com/thumbnail?id=${ucMatch[1]}&sz=w800`;
    }
    return url;
};

export function QuestsSection() {
    const [quests, setQuests] = useState<any[]>([]);
    const [filter, setFilter] = useState('All Classes');

    useEffect(() => {
        const fetchQuests = async () => {
            try {
                const res = await api.get('/quests');
                // Sorting by order_idx if necessary, or just use as is
                setQuests(res.data);
            } catch (err) {
                console.error('Failed to fetch quests', err);
            }
        };
        fetchQuests();
    }, []);

    const filteredQuests = quests.filter(quest => {
        if (filter === 'All Classes') return true;
        // Check if any of the tags correspond to the filter. 
        // Admin could use tags like "Web", "React" -> mapping "Web Dev"
        // Or we just check case-insensitive match:
        const filterLower = filter.toLowerCase();
        return quest.tags?.some((tag: string) =>
            tag.toLowerCase().includes(filterLower) ||
            (filterLower === 'web dev' && tag.toLowerCase().includes('web')) ||
            (filterLower === 'ui design' && tag.toLowerCase().includes('ui'))
        );
    });

    return (
        <section id="quests" className="py-20">
            <SectionHeading
                title="Active Quests"
                subtitle="Browse the mission logs below to view completed contracts and side projects."
            />

            <div className="flex gap-6 mb-12 border-b-2 border-dark-emerald/50 pb-4 overflow-x-auto no-scrollbar">
                {['All Classes', 'Web Dev', 'Mobile', 'UI Design'].map(cat => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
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
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-80"
                                style={{ backgroundImage: `url(${getDirectImageUrl(quest.image)})` }}
                            />
                            <div className="absolute top-4 left-4 bg-black border-2 border-neon-green px-3 py-1 font-pixel text-[10px] text-neon-green z-10 pixel-corners">
                                {quest.status}
                            </div>
                            {/* Scanline over image */}
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
                        </div>

                        {/* Project Details */}
                        <div className="lg:w-3/5 p-6 md:p-8 flex flex-col justify-between relative">
                            <div className="absolute top-6 right-6">
                                {getIconComponent(quest.icon)}
                            </div>

                            <div>
                                <div className="font-vt323 text-gray-400 text-lg mb-2">
                                    EST. {quest.year} | XP GAINED: <span className="text-neon-green">{quest.xp}</span>
                                </div>

                                <h3 className="font-pixel text-2xl md:text-3xl text-white mb-4 group-hover:text-neon-green transition-colors">
                                    {quest.title}
                                </h3>

                                <p className="font-sans text-gray-300 mb-6 leading-relaxed max-w-2xl">
                                    {quest.description}
                                </p>

                                <div className="flex flex-wrap gap-3 mb-8">
                                    {quest.tags?.map((tag: string) => (
                                        <Badge key={tag} variant="equipped">{tag}</Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4 mt-auto">
                                <PixelButton variant="primary" icon={<Eye className="w-4 h-4" />} onClick={() => quest.inspect_link ? window.open(quest.inspect_link, '_blank') : null} className={!quest.inspect_link ? 'opacity-50 cursor-not-allowed' : ''}>
                                    Inspect
                                </PixelButton>

                                <PixelButton variant="outline" icon={<Code2 className="w-4 h-4" />} onClick={() => quest.repo_link ? window.open(quest.repo_link, '_blank') : null} className={!quest.repo_link ? 'opacity-50 cursor-not-allowed' : ''}>
                                    Repo
                                </PixelButton>

                                {quest.locked && (
                                    <PixelButton variant="ghost" disabled className="opacity-50 cursor-not-allowed border border-gray-800" icon={<Lock className="w-4 h-4" />}>
                                        Locked
                                    </PixelButton>
                                )}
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
