import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CRTWrapper } from '../../components/layout/CRTWrapper';
import { PixelCard } from '../../components/ui/PixelCard';
import { PixelButton } from '../../components/ui/PixelButton';
import { TypewriterText } from '../../components/ui/TypewriterText';
import api from '../../utils/api';
import { Lock, Unlock } from 'lucide-react';

export function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', { username, password });
            if (response.data.success && response.data.token) {
                localStorage.setItem('admin_token', response.data.token);
                navigate('/admin');
            }
        } catch (err: any) {
            setError(err.response?.data?.error || 'Connection refused. Check server logs.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <CRTWrapper>
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-md">

                    <div className="mb-8 text-center">
                        <Lock className="w-12 h-12 text-neon-green mx-auto mb-4" />
                        <h1 className="font-pixel text-3xl md:text-4xl text-white uppercase drop-shadow-[0_4px_0_rgba(0,0,0,1)]">
                            Admin Access
                        </h1>
                    </div>

                    <PixelCard variant="solid" className="p-8">
                        <TypewriterText
                            text="> PLEASE IDENTIFY YOURSELF. ENTER CREDENTIALS TO OVERRIDE SYSTEM."
                            speed={30}
                            className="text-neon-green text-sm md:text-base mb-8 h-12"
                        />

                        <form onSubmit={handleLogin} className="space-y-6">

                            {error && (
                                <div className="bg-red-950/50 border-2 border-red-500 p-3 flex items-start gap-2 text-red-400 font-pixel text-[10px] pixel-corners animate-blink">
                                    <span>!</span>
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="block font-pixel text-[10px] text-gray-400 uppercase">
                                    Username Override
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-dark-bg border-2 border-gray-600 p-3 font-vt323 text-xl text-white focus:outline-none focus:border-neon-green transition-colors pixel-corners placeholder-gray-700"
                                    placeholder="_admin"
                                    autoComplete="username"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block font-pixel text-[10px] text-gray-400 uppercase">
                                    Security Passkey
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-dark-bg border-2 border-gray-600 p-3 font-vt323 text-xl text-white focus:outline-none focus:border-neon-green transition-colors pixel-corners placeholder-gray-700"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                />
                            </div>

                            <PixelButton
                                type="submit"
                                variant="primary"
                                className="w-full justify-center"
                                disabled={loading}
                                icon={loading ? undefined : <Unlock size={14} />}
                            >
                                {loading ? 'Authenticating...' : 'Bypass Security'}
                            </PixelButton>

                        </form>
                    </PixelCard>

                </div>
            </div>
        </CRTWrapper>
    );
}
