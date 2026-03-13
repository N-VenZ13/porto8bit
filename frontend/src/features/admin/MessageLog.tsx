import { useEffect, useState } from 'react';
import { PixelCard } from '../../components/ui/PixelCard';
import { TypewriterText } from '../../components/ui/TypewriterText';
import api from '../../utils/api';
import { Send, Clock } from 'lucide-react';

export function MessageLog() {
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // We haven't created the GET /messages endpoint yet, so this will fail or return empty initially
        // Let's implement this fetch safely
        const fetchMessages = async () => {
            try {
                const res = await api.get('/messages');
                setMessages(res.data);
            } catch (err) {
                console.error('Messages endpoint might not exist yet', err);
            } finally {
                setLoading(false);
            }
        };

        fetchMessages();
    }, []);

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            <div className="flex items-center gap-3 border-b-2 border-dark-emerald pb-4">
                <Send className="text-neon-green" />
                <h2 className="font-pixel text-xl text-white uppercase mt-1">Incoming Transmissions</h2>
            </div>

            <div className="bg-black/40 border-l-4 border-yellow-500 p-4 mb-8 pixel-corners">
                <TypewriterText
                    text="> READING SECURE COMM CHANNELS. ALL MESSAGES ARE END-TO-END ENCRYPTED."
                    className="text-yellow-500 text-sm font-vt323"
                />
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-neon-green font-pixel text-xs animate-pulse">DECRYPTING DATA...</div>
                ) : messages.length === 0 ? (
                    <PixelCard className="bg-dark-bg text-center py-12">
                        <div className="font-pixel text-gray-500 text-sm uppercase">NO NEW TRANSMISSIONS</div>
                    </PixelCard>
                ) : (
                    messages.map(msg => (
                        <PixelCard key={msg.id} className="p-6 bg-black/60 border-gray-800">
                            <div className="flex justify-between items-start mb-4 border-b border-gray-800 pb-4">
                                <div>
                                    <div className="font-pixel text-neongreen text-sm uppercase text-neon-green">{msg.name}</div>
                                    <a href={`mailto:${msg.email}`} className="font-sans text-blue-400 text-sm hover:underline">{msg.email}</a>
                                </div>
                                <div className="flex items-center gap-2 text-gray-500 font-vt323">
                                    <Clock size={14} />
                                    {new Date(msg.created_at).toLocaleString()}
                                </div>
                            </div>
                            <p className="font-sans text-gray-300 leading-relaxed whitespace-pre-wrap">
                                {msg.message}
                            </p>
                        </PixelCard>
                    ))
                )}
            </div>
        </div>
    );
}
