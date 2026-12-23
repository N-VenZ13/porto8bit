import { TypewriterText } from '../../components/ui/TypewriterText';
import { PixelButton } from '../../components/ui/PixelButton';
import { Badge } from '../../components/ui/Badge';
import { Play, Download, User } from 'lucide-react';
import { profile } from '../../data/profile';

interface HeroSectionProps {
    exploring: boolean;
    onToggleExplore: () => void;
}

export function HeroSection({ exploring, onToggleExplore }: HeroSectionProps) {
    return (
        <section id="top" className="min-h-[80vh] flex flex-col md:flex-row items-center justify-between gap-12 py-12">
            <div className="flex-1 space-y-8">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-6">
                        <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse"></span>
                        <span className="font-pixel text-[10px] text-neon-green uppercase tracking-widest">System Ready</span>
                    </div>
                    <h1 className="font-pixel text-4xl sm:text-5xl md:text-6xl lg:text-8xl break-words text-white uppercase drop-shadow-[0_5px_0_rgba(0,0,0,1)] leading-tight">
                        {profile.handle}
                        {profile.role.split(' ').map((word) => (
                            <span key={word}>
                                <br />
                                <span className="text-neon-green">{word}</span>
                            </span>
                        ))}
                    </h1>
                </div>

                <div className="max-w-xl">
                    <TypewriterText
                        text={profile.tagline}
                        className="text-gray-400"
                    />
                </div>

                <div className="flex flex-wrap gap-4 pt-4">
                    <PixelButton variant="primary" icon={<Play className="w-4 h-4 fill-current" />} onClick={onToggleExplore}>
                        {exploring ? 'Exit Game' : 'Start Game'}
                    </PixelButton>
                    {profile.cv ? (
                        <a
                            href={profile.cv}
                            download
                            className="relative inline-flex items-center justify-center gap-2 font-pixel text-[10px] md:text-xs uppercase px-4 py-3 md:px-6 md:py-4 transition-all duration-200 active:translate-y-1 bg-transparent text-white border-2 border-gray-600 hover:border-white hover:text-neon-green pixel-corners"
                        >
                            <Download className="w-4 h-4" />
                            Download CV
                        </a>
                    ) : (
                        <PixelButton variant="outline" icon={<Download className="w-4 h-4" />} disabled className="opacity-50 cursor-not-allowed" title="CV coming soon">
                            Download CV
                        </PixelButton>
                    )}
                </div>

                <div className="pt-12 border-t border-dark-emerald/50 max-w-md">
                    <h2 className="font-pixel text-[10px] text-gray-400 uppercase mb-4">Equipped Items</h2>
                    <div className="flex flex-wrap gap-3">
                        {profile.equipped.map((item) => (
                            <Badge key={item} variant="equipped">{item}</Badge>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 flex justify-center md:justify-end w-full relative">
                <div data-platform className="relative w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96">
                    {/* Avatar Container Frame */}
                    <div className="absolute inset-0 bg-dark-emerald/20 border-4 border-dark-emerald rotate-3 transform transition-transform hover:rotate-0 duration-300"></div>
                    <div className="absolute inset-0 bg-black border-4 border-neon-green -rotate-3 transform transition-transform hover:rotate-0 duration-300 overflow-hidden flex items-center justify-center pixel-corners bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-dark-emerald/40 to-black">

                        {/* Player Level Badge */}
                        <div className="absolute top-4 right-4 bg-neon-green text-black font-pixel text-[10px] px-2 py-1 border-2 border-black z-30">
                            PLAYER 1
                        </div>

                        {/* Avatar Image rendered directly */}
                        {profile.avatar ? (
                            <img
                                src={profile.avatar}
                                alt={`Portrait of ${profile.name}`}
                                className="absolute inset-0 w-full h-full object-cover object-top z-0"
                            />
                        ) : (
                            <User className="w-1/2 h-1/2 text-neon-green/60 z-0" aria-hidden="true" />
                        )}
                        {/* Optional green tint overlay so it blends with theme */}
                        <div className="absolute inset-0 bg-dark-emerald/20 mix-blend-color z-10 pointer-events-none"></div>

                        {/* Scanline overlay over image */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] z-20 pointer-events-none"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}
