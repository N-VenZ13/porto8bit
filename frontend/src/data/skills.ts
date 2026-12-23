import type { Skill, SkillCategory, SkillTier } from './types';

export const SKILL_CATEGORIES: SkillCategory[] = ['Frontend', 'Backend', 'Tools', 'Mobile', 'AI & Vision'];

/** Display order, strongest first. */
export const SKILL_TIERS: SkillTier[] = ['Main Weapon', 'Side Arm', 'Learning'];

export const skills: Skill[] = [
    { name: 'Blade', category: 'Frontend', tier: 'Main Weapon' },
    { name: 'Tailwind', category: 'Frontend', tier: 'Main Weapon' },
    { name: 'React', category: 'Frontend', tier: 'Side Arm' },

    { name: 'Laravel', category: 'Backend', tier: 'Main Weapon' },
    { name: 'PHP', category: 'Backend', tier: 'Main Weapon' },
    { name: 'Express', category: 'Backend', tier: 'Side Arm' },
    { name: 'Go', category: 'Backend', tier: 'Side Arm' },

    { name: 'Git', category: 'Tools', tier: 'Main Weapon' },
    { name: 'MySQL', category: 'Tools', tier: 'Main Weapon' },
    { name: 'PostgreSQL', category: 'Tools', tier: 'Side Arm' },
    { name: 'Arduino / IoT', category: 'Tools', tier: 'Side Arm' },

    { name: 'Kotlin', category: 'Mobile', tier: 'Learning' },
    { name: 'Jetpack Compose', category: 'Mobile', tier: 'Learning' },

    { name: 'Python', category: 'AI & Vision', tier: 'Side Arm' },
    { name: 'OpenCV', category: 'AI & Vision', tier: 'Side Arm' },
    { name: 'YOLO', category: 'AI & Vision', tier: 'Side Arm' },
];
