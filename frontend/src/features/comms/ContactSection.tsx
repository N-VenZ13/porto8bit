import React, { useState } from 'react';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { PixelCard } from '../../components/ui/PixelCard';
import { PixelButton } from '../../components/ui/PixelButton';
import { Send, Terminal, Mail } from 'lucide-react';
import { profile } from '../../data/profile';

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

export function ContactSection() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

    const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
        `Portfolio contact from ${formData.name || 'a visitor'}`,
    )}&body=${encodeURIComponent(formData.message)}`;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // No Web3Forms key configured: open the visitor's mail app instead.
        if (!WEB3FORMS_KEY) {
            window.location.href = mailtoHref;
            return;
        }

        setStatus('sending');
        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({
                    access_key: WEB3FORMS_KEY,
                    subject: `Portfolio contact from ${formData.name}`,
                    from_name: 'VENZ_LOG Portfolio',
                    name: formData.name,
                    email: formData.email,
                    message: formData.message,
                    botcheck: '',
                }),
            });
            const result = (await response.json()) as { success?: boolean };
            if (!response.ok || !result.success) throw new Error('Transmission Failed');

            setStatus('success');
            setFormData({ name: '', email: '', message: '' });
            setTimeout(() => setStatus('idle'), 4000);
        } catch (err) {
            console.error(err);
            setStatus('error');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <section id="contact" className="py-20 mb-20">
            <SectionHeading
                title="Comms Terminal"
                subtitle="Open a secure channel to request backup or offer a new contract."
                statusLabel="SECURE CONNECTION ESTABLISHED"
            />

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">

                {/* Terminal Dialog UI */}
                <div className="lg:col-span-2 space-y-6">
                    <PixelCard variant="highlight" className="bg-black/80">
                        <div className="flex items-center justify-between border-b-2 border-neon-green pb-2 mb-4">
                            <span className="font-pixel text-xs text-neon-green uppercase">NPC Dialogue</span>
                            <Terminal className="w-4 h-4 text-neon-green" />
                        </div>

                        <div className="font-vt323 text-xl md:text-2xl text-white leading-relaxed space-y-4">
                            <p>&gt; "Greetings, Traveler."</p>
                            <p className="text-gray-400">&gt; I am currently accepting new quests and party requests.</p>
                            <p className="text-gray-400">&gt; Fill out the form in the adjacent terminal to establish secure communications.</p>
                            {status === 'success' && (
                                <p className="text-neon-green animate-pulse">&gt; MESSAGE TRANSMITTED SUCCESSFULLY. AWAITING RESPONSE...</p>
                            )}
                            {status === 'error' && (
                                <p className="text-red-500">
                                    &gt; TRANSMISSION FAILED.{' '}
                                    <a href={mailtoHref} className="underline hover:text-white">Send via email instead.</a>
                                </p>
                            )}
                        </div>
                    </PixelCard>

                    <div className="flex gap-4">
                        <a href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer" className="w-12 h-12 bg-gray-900 border-2 border-gray-700 flex items-center justify-center hover:border-white transition-colors pixel-corners text-white font-pixel text-xs">GH</a>
                        <a href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer" className="w-12 h-12 bg-gray-900 border-2 border-gray-700 flex items-center justify-center hover:border-blue-500 transition-colors pixel-corners text-white font-pixel text-xs">IN</a>
                        <a href={`mailto:${profile.email}`} aria-label="Email" className="w-12 h-12 bg-gray-900 border-2 border-gray-700 flex items-center justify-center hover:border-neon-green transition-colors pixel-corners text-white font-pixel text-xs">@</a>
                    </div>
                </div>

                {/* Input Form */}
                <div className="lg:col-span-3">
                    <form onSubmit={handleSubmit} className="space-y-6 bg-dark-bg/80 border-l border-t border-gray-800 p-6 md:p-8 relative">
                        {/* Grid background behind form */}
                        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none -mr-4 -mb-4 border-r border-b border-gray-800" />

                        <div className="relative">
                            <label htmlFor="name" className="block font-pixel text-[10px] text-neon-green uppercase mb-2">
                                Identifier [Name]
                            </label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full bg-black/60 border-2 border-gray-700 p-3 font-sans text-white focus:outline-none focus:border-neon-green transition-colors font-vt323 text-xl pixel-corners placeholder-gray-600"
                                placeholder="Enter character name..."
                            />
                        </div>

                        <div className="relative">
                            <label htmlFor="email" className="block font-pixel text-[10px] text-neon-green uppercase mb-2">
                                Comms Link [Email]
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full bg-black/60 border-2 border-gray-700 p-3 font-sans text-white focus:outline-none focus:border-neon-green transition-colors font-vt323 text-xl pixel-corners placeholder-gray-600"
                                placeholder="user@network.com"
                            />
                        </div>

                        <div className="relative">
                            <label htmlFor="message" className="block font-pixel text-[10px] text-neon-green uppercase mb-2">
                                Transmission [Message]
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                required
                                rows={5}
                                value={formData.message}
                                onChange={handleChange}
                                className="w-full bg-black/60 border-2 border-gray-700 p-3 font-sans text-white focus:outline-none focus:border-neon-green transition-colors font-vt323 text-xl pixel-corners placeholder-gray-600 resize-none"
                                placeholder="Type your message here..."
                            />
                        </div>

                        <PixelButton
                            type="submit"
                            variant="primary"
                            className="w-full justify-center text-sm md:text-base py-4"
                            disabled={status === 'sending'}
                            icon={<Send className="w-4 h-4" />}
                        >
                            {status === 'sending' ? 'Transmitting...' : 'Send Transmission'}
                        </PixelButton>

                        <p className="relative font-vt323 text-lg text-gray-400 text-center" role="status" aria-live="polite">
                            {status === 'success' && <span className="text-neon-green">Message sent. Thanks! </span>}
                            {status === 'error' && <span className="text-red-400">Couldn't send. </span>}
                            Prefer email?{' '}
                            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-1 text-neon-green underline hover:text-white">
                                <Mail className="w-4 h-4" aria-hidden="true" />
                                {profile.email}
                            </a>
                        </p>
                    </form>
                </div>
            </div>
        </section>
    );
}
