import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, spring, random } from 'remotion';

export const AnimatedText: React.FC<{
    text: string; delay: number; fontSize: number;
    textStyle: string; color?: string; gradient?: string; tracking?: string;
}> = ({ text, delay, fontSize, textStyle, color, gradient, tracking }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    if (textStyle === 'typewriter') {
        const chars = text.split('');
        const visibleChars = Math.floor(interpolate(frame - delay, [0, chars.length * 2], [0, chars.length], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
        }));
        const displayText = chars.slice(0, visibleChars).join('');
        const cursorVisible = frame % 16 < 8 && visibleChars < chars.length;
        return (
            <div style={{
                fontSize, fontWeight: '900', letterSpacing: tracking || '-0.03em',
                ...(gradient ? { background: gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : { color: color || 'white' })
            }}>
                {displayText}{cursorVisible ? '_' : ''}
            </div>
        );
    }

    if (textStyle === 'word-cascade') {
        const words = text.split(' ');
        return (
            <div style={{ display: 'flex', gap: '0.3em', flexWrap: 'wrap', justifyContent: 'center' }}>
                {words.map((word, i) => {
                    const s = spring({ frame: frame - delay - i * 5, fps, config: { stiffness: 100 } });
                    return (
                        <div key={i} style={{
                            fontSize, fontWeight: '900', letterSpacing: tracking || '-0.03em',
                            opacity: s, transform: `translateY(${interpolate(s, [0, 1], [20, 0])}px)`,
                            ...(gradient ? { background: gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : { color: color || 'white' })
                        }}>
                            {word}
                        </div>
                    );
                })}
            </div>
        );
    }

    // Default or other styles...
    const progress = spring({ frame: frame - delay, fps, config: { stiffness: 80 } });
    return (
        <div style={{
            fontSize, fontWeight: '900', letterSpacing: tracking || '-0.03em',
            opacity: progress, transform: `scale(${interpolate(progress, [0, 1], [0.9, 1])})`,
            ...(gradient ? { background: gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : { color: color || 'white' })
        }}>
            {text}
        </div>
    );
};

export const KineticText: React.FC<{
    text: string; delay: number; fontSize: number;
    effect: 'wave' | 'spiral' | 'bounce-in' | 'random-pop';
    color?: string; gradient?: string;
}> = ({ text, delay, fontSize, effect, color, gradient }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const chars = text.split('');

    return (
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
            {chars.map((char, ci) => {
                const charDelay = delay + ci * 2;
                const localFrame = frame - charDelay;
                const s = spring({ frame: localFrame, fps, config: { stiffness: 120, damping: 10 } });

                let charTransform = '';
                let charOpacity = s;

                if (effect === 'wave') {
                    const wave = Math.sin((frame - ci * 3) * 0.08) * 15;
                    charTransform = `translateY(${interpolate(s, [0, 1], [80, 0]) + wave}px)`;
                } else if (effect === 'spiral') {
                    const angle = interpolate(s, [0, 1], [360, 0]);
                    const dist = interpolate(s, [0, 1], [200, 0]);
                    charTransform = `rotate(${angle}deg) translate(${dist}px)`;
                } else if (effect === 'bounce-in') {
                    const bounceScale = interpolate(s, [0, 0.5, 0.8, 1], [0, 1.3, 0.9, 1]);
                    charTransform = `scale(${bounceScale}) translateY(${interpolate(s, [0, 1], [100, 0])}px)`;
                } else { // random-pop
                    const rx = random(`rpx-${ci}`) * 100 - 50;
                    const ry = random(`rpy-${ci}`) * 100 - 50;
                    charTransform = `translate(${interpolate(s, [0, 1], [rx, 0])}px, ${interpolate(s, [0, 1], [ry, 0])}px) scale(${interpolate(s, [0, 1], [2, 1])})`;
                }

                return (
                    <span key={ci} style={{
                        display: 'inline-block',
                        fontSize,
                        fontWeight: '900',
                        letterSpacing: '-0.03em',
                        transform: charTransform,
                        opacity: charOpacity,
                        ...(gradient ? {
                            background: gradient,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        } : { color: color || 'white' }),
                        minWidth: char === ' ' ? '0.3em' : undefined,
                    }}>
                        {char === ' ' ? '\u00A0' : char}
                    </span>
                );
            })}
        </div>
    );
};
