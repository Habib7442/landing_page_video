import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, random } from 'remotion';
import { noise3D } from '@remotion/noise';

export const Background: React.FC<{ 
    style: string; primaryColor: string; accentColor: string; colorMood: string 
}> = ({ style, primaryColor, accentColor, colorMood }) => {
    const frame = useCurrentFrame();

    const glowColor = colorMood === 'neon' ? primaryColor : 
                      colorMood === 'pastel' ? `${primaryColor}44` :
                      colorMood === 'monochrome' ? '#ffffff' : primaryColor;

    if (style === 'wave-lines') {
        const paths = Array.from({ length: 6 }, (_, i) => {
            const y = 150 + i * 160;
            const amp = 30 + noise3D('wave', i, 0, frame * 0.004) * 20;
            const freq = 0.003 + i * 0.0005;
            const points = Array.from({ length: 40 }, (_, x) => {
                const px = x * 50;
                const py = y + Math.sin(px * freq + frame * 0.02 + i) * amp;
                return `${px},${py}`;
            }).join(' ');
            return (
                <polyline key={i} points={points} fill="none" 
                    stroke={glowColor} strokeWidth={0.5} 
                    opacity={0.08 + noise3D('wo', i, 0, frame * 0.003) * 0.05} />
            );
        });
        return (
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
                <svg width={1920} height={1080}>{paths}</svg>
            </AbsoluteFill>
        );
    }

    if (style === 'geometric') {
        const shapes = Array.from({ length: 12 }, (_, i) => {
            const x = random(`gx-${i}`) * 1920;
            const y = random(`gy-${i}`) * 1080;
            const size = random(`gs-${i}`) * 100 + 40;
            const rot = noise3D('rot', i, 0, frame * 0.003) * 360;
            const op = 0.03 + noise3D('gop', i, 0, frame * 0.004) * 0.04;
            return (
                <div key={i} style={{
                    position: 'absolute', left: x, top: y,
                    width: size, height: size,
                    border: `1px solid ${glowColor}`,
                    borderRadius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '0' : '30%',
                    transform: `rotate(${rot}deg)`,
                    opacity: op,
                }} />
            );
        });
        return <AbsoluteFill style={{ pointerEvents: 'none' }}>{shapes}</AbsoluteFill>;
    }

    if (style === 'gradient-morph') {
        const blobX = 960 + noise3D('bx', 0, 0, frame * 0.002) * 400;
        const blobY = 540 + noise3D('by', 0, 0, frame * 0.002) * 300;
        const blobR = 400 + noise3D('br', 0, 0, frame * 0.003) * 200;
        return (
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute',
                    left: blobX - blobR, top: blobY - blobR,
                    width: blobR * 2, height: blobR * 2,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${primaryColor}20 0%, transparent 70%)`,
                    filter: 'blur(80px)',
                }} />
                <div style={{
                    position: 'absolute',
                    left: 1920 - blobX - blobR / 2, top: 1080 - blobY - blobR / 2,
                    width: blobR * 1.5, height: blobR * 1.5,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${accentColor}15 0%, transparent 70%)`,
                    filter: 'blur(100px)',
                }} />
            </AbsoluteFill>
        );
    }

    if (style === 'particle-field') {
        const dots = Array.from({ length: 80 }, (_, i) => {
            const x = random(`pfx-${i}`) * 1920;
            const y = random(`pfy-${i}`) * 1080;
            const s = random(`pfs-${i}`) * 3 + 1;
            const spd = random(`pfsp-${i}`) * 0.5 + 0.1;
            const nx = noise3D('pnx', x / 1920, y / 1080, frame * 0.004) * 40;
            const yPos = ((y - frame * spd * 1.5) % 1200 + 1200) % 1200 - 60;
            return (
                <div key={i} style={{
                    position: 'absolute', left: x + nx, top: yPos,
                    width: s, height: s, borderRadius: '50%',
                    backgroundColor: glowColor,
                    opacity: random(`pfo-${i}`) * 0.25 + 0.03,
                    boxShadow: colorMood === 'neon' ? `0 0 ${s * 6}px ${glowColor}` : 'none',
                }} />
            );
        });
        return <AbsoluteFill style={{ pointerEvents: 'none' }}>{dots}</AbsoluteFill>;
    }

    // noise-grid (default)
    const ROWS = 8, COLS = 12;
    return (
        <AbsoluteFill style={{ opacity: 0.1, pointerEvents: 'none' }}>
            <svg width={1920} height={1080}>
                {new Array(COLS).fill(0).map((_, i) =>
                    new Array(ROWS).fill(0).map((__, j) => {
                        const x = i * (2000 / COLS);
                        const y = j * (1200 / ROWS);
                        const dx = noise3D('x', i / COLS, j / ROWS, frame * 0.008) * 40;
                        const dy = noise3D('y', i / COLS, j / ROWS, frame * 0.008) * 40;
                        const op = interpolate(noise3D('o', i, j, frame * 0.006), [-1, 1], [0.1, 0.8]);
                        return <circle key={`${i}-${j}`} cx={x + dx} cy={y + dy} r={2} fill={glowColor} opacity={op} />;
                    })
                )}
            </svg>
        </AbsoluteFill>
    );
};
