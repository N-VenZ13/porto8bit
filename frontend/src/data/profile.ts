import type { Profile } from './types';

export const profile: Profile = {
    name: 'Novendri',
    handle: 'VenZ_13',
    role: 'Software Dev',
    className: 'Web Developer',
    tagline: "Hi, I'm Novendri. I craft digital experiences and defeat bugs. Select an option below to begin the adventure.",
    email: 'vevenz13@gmail.com',
    github: 'https://github.com/N-VenZ13',
    linkedin: 'https://www.linkedin.com/in/novendri-noven',
    avatar: '/images/profile.jpg',
    pixelAvatar: '/images/avatar-pixel.png',
    cv: '/cv/Novendri-CV.pdf',
    equipped: ['Laravel', 'React', 'Go', 'PHP'],
    training: [
        {
            kind: 'Education',
            title: 'D3 Informatics Management',
            place: 'Politeknik Negeri Sriwijaya',
            detail: '2023–2026 · GPA 3.90/4.00',
        },
        {
            kind: 'Certificate',
            title: 'BNSP Certified: Junior Web Developer',
            place: 'LSP Polsri',
            detail: 'September 2026',
        },
    ],
};
