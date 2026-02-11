import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, random } from 'remotion';
import { noise3D } from '@remotion/noise';

// 1. CHROMATIC ABERRATION
export const ChromaticAberration: React.FC<{ intensity: number; children: React.ReactNode }> = ({ intensity, children }) => {
    const frame = useCurrentFrame();
    const shift = intensity * (1 + Math.sin(frame * 0.05) * 0.3);
    
    return (
        <div style={{ position: 'relative' }}>
            {/* Red channel shifted left */}
            <div style={{
                position: 'absolute', inset: 0,
                transform: `translateX(${-shift}px)`,
                mixBlendMode: 'screen',
                opacity: 0.7,
                filter: 'url(#redOnly)',
            }}>
                {children}
            </div>
            {/* Blue channel shifted right */}
            <div style={{
                position: 'absolute', inset: 0,
                transform: `translateX(${shift}px)`,
                mixBlendMode: 'screen',
                opacity: 0.7,
                filter: 'url(#blueOnly)',
            }}>
                {children}
            </div>
            {/* Original on top */}
            <div style={{ position: 'relative' }}>{children}</div>
            
            <svg style={{ position: 'absolute', width: 0, height: 0 }}>
                <filter id="redOnly">
                    <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
                </filter>
                <filter id="blueOnly">
                    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" />
                </filter>
            </svg>
        </div>
    );
};

// 2. CAMERA SHAKE
export const CameraShake: React.FC<{ 
    intensity: number; frequency: number; children: React.ReactNode 
}> = ({ intensity, frequency, children }) => {
    const frame = useCurrentFrame();
    const shakeX = noise3D('shakeX', 0.5, 0.5, frame * frequency) * intensity;
    const shakeY = noise3D('shakeY', 0.5, 0.5, frame * frequency) * intensity;
    const shakeRot = noise3D('shakeR', 0.5, 0.5, frame * frequency) * intensity * 0.08;
    
    return (
        <div style={{
            transform: `translate(${shakeX}px, ${shakeY}px) rotate(${shakeRot}deg)`,
            width: '100%', height: '100%',
        }}>
            {children}
        </div>
    );
};

// 3. LIGHT RAYS
export const LightRays: React.FC<{ 
    color: string; originX: number; originY: number; count?: number 
}> = ({ color, originX, originY, count = 8 }) => {
    const frame = useCurrentFrame();
    
    return (
        <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}>
            {Array.from({ length: count }, (_, i) => {
                const angle = (i / count) * Math.PI * 2 + frame * 0.003;
                const length = 600 + noise3D('rayLen', i, 0, frame * 0.005) * 300;
                const width = 2 + noise3D('rayW', i, 0, frame * 0.008) * 4;
                const opacity = 0.03 + noise3D('rayOp', i, 0, frame * 0.004) * 0.04;
                
                return (
                    <div key={i} style={{
                        position: 'absolute',
                        left: originX,
                        top: originY,
                        width: length,
                        height: width,
                        background: `linear-gradient(to right, ${color}40, transparent)`,
                        transformOrigin: '0 50%',
                        transform: `rotate(${angle}rad)`,
                        opacity,
                        filter: 'blur(2px)',
                    }} />
                );
            })}
        </AbsoluteFill>
    );
};

// 4. PARALLAX LAYER
export const ParallaxLayer: React.FC<{
    depth: number; children: React.ReactNode;
}> = ({ depth, children }) => {
    const frame = useCurrentFrame();
    const moveX = noise3D('parallaxX', depth, 0, frame * 0.002) * (20 * depth);
    const moveY = noise3D('parallaxY', depth, 0, frame * 0.002) * (15 * depth);
    
    return (
        <div style={{
            transform: `translate(${moveX}px, ${moveY}px) scale(${1 + depth * 0.02})`,
            width: '100%', height: '100%',
            position: 'absolute', inset: 0,
        }}>
            {children}
        </div>
    );
};

// 6. MASK REVEAL
export const MaskReveal: React.FC<{
    type: 'circle' | 'horizontal-wipe' | 'vertical-wipe' | 'diamond';
    progress: number; children: React.ReactNode;
}> = ({ type, progress, children }) => {
    let clipPath = '';
    
    if (type === 'circle') {
        const radius = progress * 75;
        clipPath = `circle(${radius}% at 50% 50%)`;
    } else if (type === 'horizontal-wipe') {
        clipPath = `inset(0 ${100 - progress * 100}% 0 0)`;
    } else if (type === 'vertical-wipe') {
        clipPath = `inset(${100 - progress * 100}% 0 0 0)`;
    } else if (type === 'diamond') {
        const s = progress * 75;
        clipPath = `polygon(50% ${50 - s}%, ${50 + s}% 50%, 50% ${50 + s}%, ${50 - s}% 50%)`;
    }

    return (
        <div style={{ clipPath, WebkitClipPath: clipPath, width: '100%', height: '100%' }}>
            {children}
        </div>
    );
};

// 7. MOTION TRAIL
export const MotionTrail: React.FC<{
    copies: number; spacing: number; color: string; children: React.ReactNode;
}> = ({ copies, spacing, color, children }) => {
    const frame = useCurrentFrame();
    
    return (
        <div style={{ position: 'relative' }}>
            {Array.from({ length: copies }, (_, i) => {
                const trailFrame = Math.max(0, frame - (i + 1) * spacing);
                const trailOpacity = 0.15 / (i + 1);
                const trailOffset = (i + 1) * 3;
                return (
                    <div key={i} style={{
                        position: 'absolute', inset: 0,
                        opacity: trailOpacity,
                        transform: `translateX(${-trailOffset}px) translateY(${trailOffset * 0.5}px)`,
                        filter: `blur(${(i + 1) * 2}px)`,
                    }}>
                        {children}
                    </div>
                );
            })}
            <div style={{ position: 'relative' }}>{children}</div>
        </div>
    );
};

// 8. STAGGER GRID
export const StaggerGrid: React.FC<{
    rows: number; cols: number; color: string; delay?: number;
}> = ({ rows, cols, color, delay = 0 }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    
    return (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {Array.from({ length: rows * cols }, (_, idx) => {
                const row = Math.floor(idx / cols);
                const col = idx % cols;
                const cellDelay = delay + (row + col) * 3;
                const s = spring({ frame: frame - cellDelay, fps, config: { stiffness: 80, damping: 12 } });
                const w = 1920 / cols;
                const h = 1080 / rows;
                
                return (
                    <div key={idx} style={{
                        position: 'absolute',
                        left: col * w,
                        top: row * h,
                        width: w - 2,
                        height: h - 2,
                        background: color,
                        opacity: interpolate(s, [0, 0.5, 1], [0, 0.08, 0]),
                        transform: `scale(${interpolate(s, [0, 1], [0.5, 1])})`,
                        borderRadius: 4,
                    }} />
                );
            })}
        </AbsoluteFill>
    );
};
