import { useEffect, useState } from 'react';
import { TypewriterText } from '../../components/ui/TypewriterText';
import { PixelButton } from '../../components/ui/PixelButton';
import { Badge } from '../../components/ui/Badge';
import { Play, Download } from 'lucide-react';
import api from '../../utils/api';

export function HeroSection() {
    const [settings, setSettings] = useState({ cv_link: '', profile_image: '' });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('/settings');
                setSettings({
                    cv_link: res.data.cv_link || '',
                    profile_image: res.data.profile_image || ''
                });
            } catch (err) {
                console.error('Failed to fetch settings', err);
            }
        };
        fetchSettings();
    }, []);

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

    const defaultAvatarUrl = "https://images.unsplash.com/photo-1560343776-97e7d202ff0e?q=80&w=600&auto=format&fit=crop";
    const avatarUrl = settings.profile_image ? getDirectImageUrl(settings.profile_image) : defaultAvatarUrl;
    return (
        <section className="min-h-[80vh] flex flex-col md:flex-row items-center justify-between gap-12 py-12">
            <div className="flex-1 space-y-8">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-6">
                        <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse"></span>
                        <span className="font-pixel text-[10px] text-neon-green uppercase tracking-widest">System Ready</span>
                    </div>
                    <h1 className="font-pixel text-5xl md:text-7xl lg:text-8xl text-white uppercase drop-shadow-[0_5px_0_rgba(0,0,0,1)] leading-tight">
                        VenZ_13
                        <br />
                        <span className="text-neon-green">Software</span>
                        <br />
                        <span className="text-neon-green">Dev</span>
                    </h1>
                </div>

                <div className="max-w-xl">
                    <TypewriterText
                        text="Hi, I'm Novendri. I craft digital experiences and defeat bugs. Select an option below to begin the adventure."
                        className="text-gray-400"
                    />
                </div>

                <div className="flex flex-wrap gap-4 pt-4">
                    <PixelButton variant="primary" icon={<Play className="w-4 h-4 fill-current" />} onClick={() => window.location.href = '#quests'}>
                        Start Game
                    </PixelButton>
                    <PixelButton
                        variant="outline"
                        icon={<Download className="w-4 h-4" />}
                        onClick={() => settings.cv_link ? window.open(settings.cv_link, '_blank') : null}
                        className={!settings.cv_link ? 'opacity-50 cursor-not-allowed' : ''}
                    >
                        Download CV
                    </PixelButton>
                </div>

                <div className="pt-12 border-t border-dark-emerald/50 max-w-md">
                    <h3 className="font-pixel text-[10px] text-gray-500 uppercase mb-4">Equipped Items</h3>
                    <div className="flex flex-wrap gap-3">
                        <Badge variant="equipped">Laravel</Badge>
                        <Badge variant="equipped">Arduino</Badge>
                        <Badge variant="equipped">React</Badge>
                        <Badge variant="equipped">Android</Badge>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex justify-center md:justify-end w-full relative">
                <div className="relative w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96">
                    {/* Avatar Container Frame */}
                    <div className="absolute inset-0 bg-dark-emerald/20 border-4 border-dark-emerald rotate-3 transform transition-transform hover:rotate-0 duration-300"></div>
                    <div className="absolute inset-0 bg-black border-4 border-neon-green -rotate-3 transform transition-transform hover:rotate-0 duration-300 overflow-hidden flex items-center justify-center pixel-corners bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-dark-emerald/40 to-black">

                        {/* Player Level Badge */}
                        <div className="absolute top-4 right-4 bg-neon-green text-black font-pixel text-xs px-2 py-1 border-2 border-black z-10">
                            vv
                        </div>

                        {/* Avatar Image rendered directly */}
                        <img
                            src={avatarUrl}
                            alt="Profile"
                            className="absolute inset-0 w-full h-full object-cover z-0"
                        />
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
