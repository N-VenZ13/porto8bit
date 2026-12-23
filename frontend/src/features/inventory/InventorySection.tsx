import { SectionHeading } from '../../components/ui/SectionHeading';
import { PixelCard } from '../../components/ui/PixelCard';
import { Badge } from '../../components/ui/Badge';
import { skills, SKILL_CATEGORIES, SKILL_TIERS } from '../../data/skills';
import type { SkillCategory, SkillTier } from '../../data/types';

const categoryStyles: Record<SkillCategory, string> = {
    Frontend: 'text-neon-green border-dark-emerald',
    Backend: 'text-yellow-400 border-gray-800',
    Tools: 'text-blue-400 border-gray-800',
    Mobile: 'text-pink-400 border-gray-800',
    'AI & Vision': 'text-orange-400 border-gray-800',
};

const tierStyles: Record<SkillTier, { badge: 'equipped' | 'inventory'; className: string; icon: string }> = {
    'Main Weapon': { badge: 'equipped', className: '', icon: '★' },
    'Side Arm': { badge: 'inventory', className: 'text-white border-gray-400', icon: '◆' },
    Learning: { badge: 'inventory', className: 'border-dashed', icon: '…' },
};

export function InventorySection() {
    return (
        <section id="skills" className="py-20 text-white">
            <SectionHeading
                title="Skill Inventory"
                subtitle="Review player loadout: main weapons, side arms, and gear still being unlocked."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
                {SKILL_CATEGORIES.map((category, index) => (
                    <PixelCard key={category} variant="default" className={`flex flex-col ${index < 3 ? 'lg:col-span-2' : 'lg:col-span-3'} ${index === SKILL_CATEGORIES.length - 1 ? 'md:col-span-2' : ''}`}>
                        <h3 className={`font-pixel text-xl mb-6 pb-2 border-b-2 border-dashed ${categoryStyles[category]}`}>
                            {category}
                        </h3>
                        <div className="space-y-6 flex-grow">
                            {SKILL_TIERS.map((tier) => {
                                const items = skills.filter((s) => s.category === category && s.tier === tier);
                                if (items.length === 0) return null;
                                const style = tierStyles[tier];
                                return (
                                    <div key={tier}>
                                        <h4 className="font-pixel text-[10px] text-gray-400 uppercase mb-3">
                                            <span aria-hidden="true">{style.icon} </span>
                                            {tier}
                                        </h4>
                                        <ul className="flex flex-wrap gap-3">
                                            {items.map((skill) => (
                                                <li key={skill.name}>
                                                    <Badge variant={style.badge} className={style.className}>
                                                        {skill.name}
                                                    </Badge>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>
                    </PixelCard>
                ))}
            </div>
        </section>
    );
}
