import { useEffect, useState } from 'react';
import { PixelCard } from '../../components/ui/PixelCard';
import { TypewriterText } from '../../components/ui/TypewriterText';
import api from '../../utils/api';
import { Database, TrendingUp, Users, AlertCircle } from 'lucide-react';

export function Dashboard() {
    const [stats, setStats] = useState({ quests: 0, skills: 0, messages: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [questsRes, skillsRes, messagesRes] = await Promise.all([
                    api.get('/quests'),
                    api.get('/skills'),
                    api.get('/messages')
                ]);

                setStats({
                    quests: questsRes.data.length,
                    skills: skillsRes.data.length,
                    messages: messagesRes.data.length
                });
            } catch (err) {
                console.error("Failed to load dashboard stats", err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex items-center gap-4 border-b-2 border-dark-emerald pb-4">
                <Database className="text-neon-green" size={24} />
                <h2 className="font-pixel text-2xl text-white uppercase drop-shadow-[0_2px_0_rgba(0,0,0,1)]">
                    System Overview
                </h2>
            </div>

            <div className="bg-black/40 border-l-4 border-neon-green p-4 flex gap-4 items-start pixel-corners">
                <TrendingUp className="text-neon-green shrink-0 mt-1" />
                <div>
                    <TypewriterText
                        text="> WELCOME TO ADMIN_SYS. ALL SYSTEMS FUNCTIONING WITHIN NORMAL PARAMETERS."
                        className="text-neon-green text-sm md:text-base font-vt323"
                    />
                    <p className="text-gray-400 font-sans text-sm mt-2">
                        Use the sidebar to manage your portfolio data. Changes made here will instantly reflect on the public interface.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <PixelCard variant="default" className="flex items-center gap-6 p-6">
                    <div className="bg-dark-bg border-2 border-dark-emerald p-4">
                        <Database className="text-blue-400" size={32} />
                    </div>
                    <div>
                        <div className="font-pixel text-[10px] text-gray-400 uppercase mb-2">Total Quests</div>
                        <div className="font-pixel text-4xl text-white">
                            {loading ? '-' : stats.quests}
                        </div>
                    </div>
                </PixelCard>

                <PixelCard variant="default" className="flex items-center gap-6 p-6">
                    <div className="bg-dark-bg border-2 border-dark-emerald p-4">
                        <Users className="text-yellow-400" size={32} />
                    </div>
                    <div>
                        <div className="font-pixel text-[10px] text-gray-400 uppercase mb-2">Total Skills</div>
                        <div className="font-pixel text-4xl text-white">
                            {loading ? '-' : stats.skills}
                        </div>
                    </div>
                </PixelCard>

                <PixelCard variant="default" className="flex items-center gap-6 p-6">
                    <div className="bg-dark-bg border-2 border-dark-emerald p-4">
                        <AlertCircle className="text-red-400" size={32} />
                    </div>
                    <div>
                        <div className="font-pixel text-[10px] text-gray-400 uppercase mb-2">Unread Comms</div>
                        <div className="font-pixel text-4xl text-white">
                            {loading ? '-' : stats.messages}
                        </div>
                    </div>
                </PixelCard>
            </div>
        </div>
    );
}
