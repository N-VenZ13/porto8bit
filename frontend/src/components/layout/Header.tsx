import { useState } from 'react';
import { PixelButton } from '../ui/PixelButton';
import { Terminal, Menu, X } from 'lucide-react';

export function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navLinks = [
        { name: 'Profile', href: '#profile' },
        { name: 'Quests', href: '#quests' },
        { name: 'Skills', href: '#skills' },
        { name: 'Arcade', href: '#arcade' },
        { name: 'Contact', href: '#contact' },
    ];

    return (
        <header className="fixed top-0 left-0 right-0 z-40 bg-dark-bg/90 backdrop-blur-md border-b border-dark-emerald/50">
            <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
                {/* Logo / Player Identity */}
                <a href="#top" className="flex items-center gap-3" aria-label="VENZ_LOG, back to top">
                    <Terminal className="w-6 h-6 text-neon-green" aria-hidden="true" />
                    <span className="font-pixel text-sm md:text-base text-white tracking-widest uppercase flex items-center gap-2">
                        VENZ_LOG
                        <span className="hidden md:inline-flex w-2 h-4 bg-neon-green animate-blink"></span>
                    </span>
                </a>

                {/* Desktop Navigation */}
                <nav aria-label="Main" className="hidden md:flex items-center gap-4 lg:gap-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            className="font-pixel text-xs text-gray-400 hover:text-neon-green transition-colors uppercase"
                        >
                            {link.name}
                        </a>
                    ))}
                    <PixelButton variant="outline" className="hidden lg:inline-flex text-[10px] md:text-xs px-4 py-2" onClick={() => window.location.href = '#contact'}>
                        Connect
                    </PixelButton>
                </nav>

                {/* Mobile Menu Toggle */}
                <button
                    type="button"
                    className="md:hidden text-neon-green p-2 -mr-2"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-menu"
                >
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {mobileMenuOpen && (
                <nav id="mobile-menu" aria-label="Mobile" className="md:hidden border-b border-dark-emerald bg-dark-bg">
                    <div className="px-4 py-4 flex flex-col gap-4">
                        {navLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                className="font-pixel text-xs text-white hover:text-neon-green uppercase border-b border-dark-emerald/50 pb-2"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {link.name}
                            </a>
                        ))}
                        <PixelButton variant="outline" className="w-full text-xs" onClick={() => { window.location.href = '#contact'; setMobileMenuOpen(false); }}>
                            Connect
                        </PixelButton>
                    </div>
                </nav>
            )}
        </header>
    );
}
