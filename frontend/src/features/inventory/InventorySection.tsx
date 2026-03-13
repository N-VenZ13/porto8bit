import { SectionHeading } from '../../components/ui/SectionHeading';
import { PixelCard } from '../../components/ui/PixelCard';
import { ProgressBar } from '../../components/ui/ProgressBar';

import { useEffect, useState } from 'react';
import api from '../../utils/api';

export function InventorySection() {
    const [skills, setSkills] = useState<any[]>([]);

    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const res = await api.get('/skills');
                setSkills(res.data);
            } catch (err) {
                console.error('Failed to fetch skills', err);
            }
        };
        fetchSkills();
    }, []);

    const frontendSkills = skills.filter(s => s.category === 'Frontend');
    const backendSkills = skills.filter(s => s.category === 'Backend');
    const tools = skills.filter(s => s.category === 'Tools');

    return (
        <section id="skills" className="py-20 text-white">
            <SectionHeading
                title="Skill Inventory"
                subtitle="Review player statistics and tool proficiencies."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <PixelCard variant="default" className="flex flex-col">
                    <h3 className="font-pixel text-xl mb-6 text-neon-green pb-2 border-b-2 border-dark-emerald border-dashed">
                        Frontend
                    </h3>
                    <div className="space-y-6 flex-grow">
                        {frontendSkills.map((skill, i) => (
                            <ProgressBar
                                key={i}
                                label={skill.label}
                                value={skill.value}
                                color="green"
                            />
                        ))}
                    </div>
                </PixelCard>

                <PixelCard variant="default" className="flex flex-col">
                    <h3 className="font-pixel text-xl mb-6 text-yellow-400 pb-2 border-b-2 border-gray-800 border-dashed">
                        Backend
                    </h3>
                    <div className="space-y-6 flex-grow">
                        {backendSkills.map((skill, i) => (
                            <ProgressBar
                                key={i}
                                label={skill.label}
                                value={skill.value}
                                color="yellow"
                            />
                        ))}
                    </div>
                </PixelCard>

                <PixelCard variant="default" className="flex flex-col">
                    <h3 className="font-pixel text-xl mb-6 text-blue-400 pb-2 border-b-2 border-gray-800 border-dashed">
                        Tools
                    </h3>
                    <div className="space-y-6 flex-grow">
                        {tools.map((skill, i) => (
                            <ProgressBar
                                key={i}
                                label={skill.label}
                                value={skill.value}
                                color="blue"
                            />
                        ))}
                    </div>
                </PixelCard>
            </div>

            {/* <div className="mt-12 bg-black/50 p-6 border-2 border-gray-800 flex items-start gap-4 pixel-corners">
                <div className="w-12 h-12 flex-shrink-0 bg-dark-emerald/50 border-2 border-neon-green flex items-center justify-center font-pixel text-neon-green text-sm">
                    !
                </div>
                <div>
                    <h4 className="font-pixel text-sm text-white mb-2 uppercase tracking-wide">New Skill Unlocked: 3D Web</h4>
                    <p className="font-sans text-gray-400 text-sm">
                        Currently gaining EXP in Three.js and React Three Fiber to build immersive web environments. Expected to hit Level 10 soon.
                    </p>
                </div>
            </div> */}
        </section>
    );
}
