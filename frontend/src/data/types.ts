export type QuestCategory = 'Web Dev' | 'Backend' | 'IoT' | 'AI';

export interface Quest {
    id: string;
    title: string;
    /** Short line shown under the title. */
    subtitle: string;
    description: string;
    categories: QuestCategory[];
    tags: string[];
    year: number;
    repoUrl: string;
    demoUrl?: string;
    /** Path under /public, e.g. /images/projects/sipaten.png */
    image: string;
    imageAlt: string;
    /** Where the project was built, e.g. an internship or job. */
    context?: string;
}

export type SkillCategory = 'Frontend' | 'Backend' | 'Tools' | 'Mobile' | 'AI & Vision';

export type SkillTier = 'Main Weapon' | 'Side Arm' | 'Learning';

export interface Skill {
    name: string;
    category: SkillCategory;
    tier: SkillTier;
}

export interface Training {
    kind: 'Education' | 'Certificate';
    title: string;
    place: string;
    detail: string;
}

export interface Profile {
    name: string;
    handle: string;
    role: string;
    /** Shown next to the level on the character sheet. */
    className: string;
    tagline: string;
    email: string;
    github: string;
    linkedin: string;
    /** Path under /public, or '' to use the pixel placeholder. */
    avatar: string;
    /** Pixel portrait for the character sheet, 56x71. */
    pixelAvatar: string;
    /** Path under /public, or '' to disable the Download CV button. */
    cv: string;
    equipped: string[];
    training: Training[];
}
