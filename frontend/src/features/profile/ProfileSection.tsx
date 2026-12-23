import { useEffect, useState } from 'react';
import { PixelCard } from '../../components/ui/PixelCard';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { profile } from '../../data/profile';
import { levelFor, loadStats, snapshotStats } from './githubStats';

const BAR_BLOCKS = 20;
const LANGUAGE_COUNT = 4;

/** Row of blocks, filled from the left. */
function BlockBar({ value, className }: { value: number; className: string }) {
    const filled = Math.max(1, Math.round(value * BAR_BLOCKS));
    return (
        <div className="flex gap-[3px]" aria-hidden="true">
            {Array.from({ length: BAR_BLOCKS }, (_, i) => (
                <span key={i} className={`h-3 flex-1 ${i < filled ? className : 'bg-gray-800'}`} />
            ))}
        </div>
    );
}

export function ProfileSection() {
    const [stats, setStats] = useState(snapshotStats);

    useEffect(() => {
        let active = true;
        void loadStats().then((latest) => {
            if (active) setStats(latest);
        });
        return () => {
            active = false;
        };
    }, []);

    const { level, next, progress } = levelFor(stats.contributions);
    const languages = stats.languages.slice(0, LANGUAGE_COUNT);
    const numbers = [
        { label: 'Contributions', value: stats.contributions },
        { label: 'Commits', value: stats.commits },
        { label: 'Best streak', value: `${stats.longestStreak} days` },
    ];

    return (
        <section id="profile" className="py-20 scroll-mt-24 text-white">
            <SectionHeading title="Character Sheet" subtitle="Player stats from GitHub, plus training and certification." />

            <PixelCard className="mb-8">
                <div className="flex flex-col md:flex-row gap-8">
                    <div className="mx-auto md:mx-0 shrink-0 self-start bg-dark-bg border-2 border-neon-green pt-4 px-4">
                        <img
                            src={profile.pixelAvatar}
                            alt={`Pixel portrait of ${profile.name}`}
                            width={168}
                            height={213}
                            loading="lazy"
                            className="block [image-rendering:pixelated]"
                        />
                    </div>

                    <div className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                            <h3 className="font-pixel text-lg md:text-xl mb-4 leading-relaxed">
                                LV.{level} <span className="text-yellow-400">{profile.className}</span>
                            </h3>
                            <BlockBar value={progress} className="bg-neon-green" />
                            <p className="font-vt323 text-lg text-gray-400 mt-2 mb-6">
                                XP {stats.contributions} / {next} to LV.{level + 1}
                            </p>
                            <dl className="space-y-3">
                                {numbers.map(({ label, value }) => (
                                    <div key={label} className="flex items-baseline justify-between gap-4 border-b border-dashed border-gray-700 pb-2">
                                        <dt className="font-vt323 text-xl text-gray-300">{label}</dt>
                                        <dd className="font-pixel text-xs text-neon-green">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>

                        <div>
                            <h3 className="font-pixel text-xs text-neon-green uppercase mb-5">Top Languages</h3>
                            <ul className="space-y-4">
                                {languages.map(({ name, percent }) => (
                                    <li key={name}>
                                        <div className="flex justify-between font-vt323 text-xl mb-1">
                                            <span className="text-gray-200">{name}</span>
                                            <span className="text-gray-400">{percent}%</span>
                                        </div>
                                        <BlockBar value={percent / 100} className="bg-yellow-400" />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                <p className="font-vt323 text-lg text-gray-400 mt-6">
                    Last 12 months on public GitHub, updated daily. Languages by code size.
                </p>
            </PixelCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {profile.training.map((item) => (
                    <PixelCard key={item.title}>
                        <p className="font-pixel text-[10px] text-neon-green uppercase mb-4">{item.kind}</p>
                        <h3 className="font-pixel text-sm md:text-base leading-relaxed mb-3">{item.title}</h3>
                        <p className="font-vt323 text-xl text-gray-300">{item.place}</p>
                        <p className="font-vt323 text-xl text-gray-400">{item.detail}</p>
                    </PixelCard>
                ))}
            </div>
        </section>
    );
}
