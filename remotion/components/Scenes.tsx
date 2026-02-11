import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Img } from 'remotion';
import { makeTransform, translateY, scale } from '@remotion/animation-utils';
import { AnimatedText } from './Typography';

const SPRING_CONFIGS: Record<string, { stiffness: number; damping: number }> = {
    'zoom-burst': { stiffness: 200, damping: 12 },
    'fade-minimal': { stiffness: 30, damping: 28 },
    'glitch-reveal': { stiffness: 300, damping: 6 },
    'slide-cinematic': { stiffness: 40, damping: 20 },
    'particle-form': { stiffness: 60, damping: 14 },
};

// ==================== INTRO SCENE ====================
interface IntroProps {
    title: string; tagline: string; primaryColor: string; accentColor: string;
    introStyle: string; textStyle: string; colorMood: string;
}

export const IntroScene: React.FC<IntroProps> = ({ title, tagline, primaryColor, accentColor, introStyle, textStyle }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const config = SPRING_CONFIGS[introStyle] || SPRING_CONFIGS['fade-minimal'];
    const entry = spring({ frame, fps, config });

    const titleGradient = `linear-gradient(135deg, #fff 0%, ${primaryColor} 100%)`;

    return (
        <AbsoluteFill style={{
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        }}>
            {/* Subtle radial glow behind the title */}
            <div style={{
                position: 'absolute', width: 800, height: 800, borderRadius: '50%',
                background: `radial-gradient(circle, ${primaryColor}18 0%, transparent 70%)`,
                filter: 'blur(60px)',
            }} />

            <div style={{
                transform: makeTransform([
                    scale(interpolate(entry, [0, 1], [0.85, 1])),
                    translateY(interpolate(entry, [0, 1], [40, 0])),
                ]),
                opacity: entry,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                maxWidth: 1600, padding: '0 80px',
            }}>
                <AnimatedText text={title} delay={8} fontSize={130} textStyle={textStyle} gradient={titleGradient} />
                <div style={{ height: 24 }} />
                <div style={{
                    fontSize: 32, color: 'rgba(255,255,255,0.4)',
                    fontWeight: '300', letterSpacing: '0.22em', textTransform: 'uppercase',
                    textAlign: 'center',
                    opacity: interpolate(frame, [40, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                    transform: `translateY(${interpolate(frame, [40, 70], [15, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`,
                }}>{tagline}</div>

                {/* Accent line */}
                <div style={{
                    width: interpolate(frame, [55, 90], [0, 280], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                    height: 1, 
                    background: `linear-gradient(to right, transparent, ${accentColor}88, transparent)`,
                    marginTop: 36,
                }} />
            </div>
        </AbsoluteFill>
    );
};

// ==================== SCREENSHOT SCENE ====================
interface ScreenshotProps {
    screenshot: string; title: string; primaryColor: string; screenshotStyle: string;
}

export const ScreenshotScene: React.FC<ScreenshotProps> = ({ screenshot, title, primaryColor, screenshotStyle }) => {
    const frame = useCurrentFrame();
    const { fps, durationInFrames } = useVideoConfig();

    // Smooth entry spring
    const entry = spring({ frame, fps, config: { stiffness: 40, damping: 20 } });

    // Slow cinematic scroll — moves from "top of page" to "bottom of page" over the scene duration
    const scrollY = interpolate(frame, [30, durationInFrames - 30], [0, -40], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });

    // Subtle zoom during the scroll
    const zoomScale = interpolate(frame, [0, durationInFrames], [1.02, 1.06], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });

    // Different entry animations per style
    const getEntryTransform = () => {
        switch (screenshotStyle) {
            case 'browser-3d':
                return `perspective(2000px) rotateX(${interpolate(entry, [0, 1], [8, 2])}deg) translateY(${interpolate(entry, [0, 1], [60, 0])}px)`;
            case 'perspective-tilt':
                return `perspective(1500px) rotateY(${interpolate(entry, [0, 1], [-20, -5])}deg) rotateX(${interpolate(entry, [0, 1], [5, 2])}deg)`;
            case 'floating-card':
                const float = Math.sin(frame * 0.04) * 8;
                return `translateY(${interpolate(entry, [0, 1], [120, 0]) + float}px)`;
            case 'split-reveal':
                return `scaleX(${interpolate(entry, [0, 1], [0, 1])})`;
            default: // full-bleed
                return `scale(${interpolate(entry, [0, 1], [1.1, 1])})`;
        }
    };

    return (
        <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{
                width: '90%', height: '88%',
                borderRadius: 20, overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 60px ${primaryColor}15`,
                opacity: entry,
                transform: getEntryTransform(),
                display: 'flex', flexDirection: 'column',
                backgroundColor: '#0a0a0a',
            }}>
                {/* Browser chrome bar */}
                <div style={{
                    height: 36, minHeight: 36,
                    background: 'rgba(255,255,255,0.03)',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex', alignItems: 'center', gap: 7, padding: '0 14px',
                }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f56' }} />
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#27c93f' }} />
                    <div style={{
                        flex: 1, textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.2)',
                        letterSpacing: '0.08em', fontWeight: '500',
                    }}>{title.toLowerCase().replace(/\s+/g, '')}.com</div>
                </div>

                {/* Screenshot area — fills remaining space, scrolls slowly */}
                <div style={{
                    flex: 1, overflow: 'hidden', position: 'relative',
                }}>
                    {screenshot ? (
                        <Img src={screenshot} style={{
                            width: '100%',
                            objectFit: 'cover',
                            objectPosition: 'top center',
                            transform: `translateY(${scrollY}%) scale(${zoomScale})`,
                            transformOrigin: 'top center',
                        }} />
                    ) : (
                        <div style={{
                            width: '100%', height: '100%',
                            display: 'flex', justifyContent: 'center', alignItems: 'center',
                            color: 'rgba(255,255,255,0.06)', fontSize: 60, fontWeight: '900',
                            letterSpacing: '-0.03em',
                        }}>{title}</div>
                    )}
                </div>
            </div>
        </AbsoluteFill>
    );
};

// ==================== OUTRO SCENE ====================
interface OutroProps {
    title: string; tagline: string; primaryColor: string; accentColor: string;
    outroStyle: string; textStyle: string;
}

export const OutroScene: React.FC<OutroProps> = ({ title, tagline, primaryColor, accentColor, outroStyle, textStyle }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const entry = spring({ frame, fps, config: { stiffness: 40, damping: 18 } });

    return (
        <AbsoluteFill style={{
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        }}>
            {/* Background glow */}
            <div style={{
                position: 'absolute', width: 900, height: 900, borderRadius: '50%',
                background: `radial-gradient(circle, ${primaryColor}12 0%, transparent 70%)`,
                filter: 'blur(80px)',
            }} />

            <div style={{
                opacity: entry,
                transform: `scale(${interpolate(entry, [0, 1], [0.92, 1])}) translateY(${interpolate(entry, [0, 1], [30, 0])}px)`,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 28,
            }}>
                <AnimatedText text={title} delay={5} fontSize={110} textStyle={textStyle} color="white" />
                
                <div style={{
                    fontSize: 28, color: 'rgba(255,255,255,0.3)',
                    fontWeight: '300', letterSpacing: '0.15em', textTransform: 'uppercase',
                    opacity: interpolate(frame, [30, 55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                }}>{tagline}</div>

                {/* CTA Button */}
                <div style={{
                    padding: '18px 48px',
                    background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                    borderRadius: 50, color: 'white', fontWeight: '700', fontSize: 22,
                    letterSpacing: '0.04em',
                    boxShadow: `0 20px 50px ${primaryColor}55`,
                    opacity: interpolate(frame, [45, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                    transform: `translateY(${interpolate(frame, [45, 70], [20, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`,
                }}>Get Started →</div>
            </div>
        </AbsoluteFill>
    );
};
