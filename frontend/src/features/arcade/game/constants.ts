/** Internal canvas resolution. The canvas is scaled up with CSS (pixelated). */
export const WIDTH = 320;
export const HEIGHT = 240;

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
    text: '#ffffff',
    accent: '#00ff00',
    bossBar: '#ff4d4d',
    bossBarBg: '#3a0d0d',
} as const;

export const PIXEL_FONT = '"Press Start 2P", monospace';
