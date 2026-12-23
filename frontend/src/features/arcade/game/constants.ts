import { HEIGHT } from '../shared/screen';

export const PLAYER_Y = HEIGHT - 22;
/** Enemies whose bottom edge crosses this line cost the player a life. */
export const DANGER_Y = PLAYER_Y - 6;

export const PLAYER_SPEED = 130;
export const PLAYER_FIRE_COOLDOWN = 0.22;
export const PATCH_SPEED = 250;
export const INVULNERABLE_TIME = 1.5;
export const START_LIVES = 3;
export const WAVE_BANNER_TIME = 1.6;

export const COLORS = {
    bg: '#050d1a',
    star: 'rgba(0, 255, 0, 0.35)',
    patch: '#00ff00',
    error: '#ff4d4d',
    danger: 'rgba(255, 77, 77, 0.25)',
    quietDay: '#1d3a5c',
    text: '#ffffff',
    accent: '#00ff00',
    bossBar: '#ff4d4d',
    bossBarBg: '#3a0d0d',
} as const;

export const HI_KEYS = {
    story: 'venz13:bug-hunter:hi',
    invaders: 'venz13:contribution-invaders:hi',
} as const;
