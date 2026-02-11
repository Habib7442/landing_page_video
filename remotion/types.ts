export interface Scene {
    text: string;
    subtext?: string;
    timing: number;
    duration: number;
}

export interface MainProps {
    title: string;
    tagline: string;
    primaryColor: string;
    accentColor: string;
    screenshot: string;
    logo?: string;
    scenes: Scene[];
    // Animation DNA — AI picks unique combos per brand
    introStyle: 'zoom-burst' | 'fade-minimal' | 'glitch-reveal' | 'slide-cinematic' | 'particle-form';
    screenshotStyle: 'browser-3d' | 'floating-card' | 'full-bleed' | 'split-reveal' | 'perspective-tilt';
    textStyle: 'typewriter' | 'word-cascade' | 'glitch-in' | 'fade-blur' | 'scale-bounce';
    transitionType: 'fade' | 'wipe' | 'slide' | 'flip' | 'clock-wipe' | 'iris';
    backgroundStyle: 'noise-grid' | 'wave-lines' | 'geometric' | 'gradient-morph' | 'particle-field';
    outroStyle: 'logo-pulse' | 'fade-elegant' | 'zoom-out' | 'slide-away';
    colorMood: 'neon' | 'pastel' | 'monochrome' | 'duotone' | 'vibrant';
}
