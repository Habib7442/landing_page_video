import {
    AbsoluteFill,
    Html5Audio,
    Sequence,
    interpolate,
    useCurrentFrame,
    useVideoConfig,
    spring,
    Img,
} from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { wipe } from '@remotion/transitions/wipe';
import { slide } from '@remotion/transitions/slide';
import { flip } from '@remotion/transitions/flip';
import { clockWipe } from '@remotion/transitions/clock-wipe';
import { iris } from '@remotion/transitions/iris';
import React from 'react';

import { MainProps } from './types';
import { Background } from './components/Background';
import { AnimatedText } from './components/Typography';
import { IntroScene, ScreenshotScene, OutroScene } from './components/Scenes';

// ==================== MAIN COMPOSITION ====================
export const Main: React.FC<MainProps> = (props) => {
    const {
        title, tagline, primaryColor, accentColor, screenshot, logo, scenes,
        voiceoverAudio, sceneAudioUrls,
        introStyle, screenshotStyle, textStyle, transitionType, backgroundStyle,
        outroStyle, colorMood,
    } = props;
    const frame = useCurrentFrame();
    const { durationInFrames, fps } = useVideoConfig();

    // Scene logic
    const safeScenes = scenes && scenes.length > 0 ? scenes : [{ text: title, timing: 0, duration: 150 }];
    const currentScene = safeScenes.reduce((prev, curr) => (frame >= curr.timing ? curr : prev), safeScenes[0]);
    const sceneIdx = safeScenes.indexOf(currentScene);
    const totalProgress = frame / durationInFrames;

    // Transition picker
    const getTransition = (): any => {
        switch (transitionType) {
            case 'wipe': return wipe();
            case 'slide': return slide();
            case 'flip': return flip();
            case 'clock-wipe': return clockWipe({ width: 1920, height: 1080 });
            case 'iris': return iris({ width: 1920, height: 1080 });
            default: return fade();
        }
    };

    // Timing breakpoints
    const introDuration = 210;
    const outroDuration = 280;
    const screenshotDuration = durationInFrames - introDuration - outroDuration;

    // HUD visibility — hidden during intro and outro for cinematic feel
    const hudOpacity = interpolate(
        frame,
        [introDuration - 30, introDuration + 30, durationInFrames - outroDuration - 30, durationInFrames - outroDuration + 10],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    // Top bar — fades in early, fades out late
    const topBarOpacity = interpolate(
        frame,
        [40, 90, durationInFrames - 80, durationInFrames - 30],
        [0, 0.85, 0.85, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    return (
        <AbsoluteFill style={{
            backgroundColor: '#050505',
            fontFamily: '"Inter", "SF Pro Display", -apple-system, system-ui, sans-serif',
        }}>
            {/* =========== LAYER 1: Background =========== */}
            <Background style={backgroundStyle} primaryColor={primaryColor} accentColor={accentColor} colorMood={colorMood} />

            {/* =========== AUDIO: Synced Voiceover Narration =========== */}
            {sceneAudioUrls && sceneAudioUrls.length > 0 ? (
                sceneAudioUrls.map((url, i) => {
                    const scene = safeScenes[i];
                    if (!url || !scene) return null;
                    return (
                        <Sequence key={i} from={scene.timing} durationInFrames={scene.duration}>
                            <Html5Audio src={url} volume={0.85} />
                        </Sequence>
                    );
                })
            ) : voiceoverAudio && (
                <Html5Audio
                    src={voiceoverAudio}
                    volume={(f) =>
                        interpolate(f, [0, 30, durationInFrames - 30, durationInFrames], [0, 0.85, 0.85, 0], {
                            extrapolateLeft: 'clamp',
                            extrapolateRight: 'clamp',
                        })
                    }
                />
            )}

            {/* =========== LAYER 2: Scene Transitions =========== */}
            <TransitionSeries>
                {/* INTRO */}
                <TransitionSeries.Sequence durationInFrames={introDuration}>
                    <IntroScene
                        title={title} tagline={tagline}
                        primaryColor={primaryColor} accentColor={accentColor}
                        introStyle={introStyle} textStyle={textStyle} colorMood={colorMood}
                    />
                </TransitionSeries.Sequence>

                <TransitionSeries.Transition
                    presentation={getTransition()}
                    timing={linearTiming({ durationInFrames: 50 })}
                />

                {/* SCREENSHOT / MAIN CONTENT */}
                <TransitionSeries.Sequence durationInFrames={screenshotDuration}>
                    <ScreenshotScene
                        screenshot={screenshot} title={title}
                        primaryColor={primaryColor} screenshotStyle={screenshotStyle}
                    />
                </TransitionSeries.Sequence>

                <TransitionSeries.Transition
                    presentation={fade()}
                    timing={linearTiming({ durationInFrames: 50 })}
                />

                {/* OUTRO */}
                <TransitionSeries.Sequence durationInFrames={outroDuration}>
                    <OutroScene
                        title={title} tagline={tagline}
                        primaryColor={primaryColor} accentColor={accentColor}
                        outroStyle={outroStyle} textStyle={textStyle}
                    />
                </TransitionSeries.Sequence>
            </TransitionSeries>

            {/* =========== LAYER 3: HUD Overlay =========== */}
            <AbsoluteFill style={{ zIndex: 10, pointerEvents: 'none' }}>
                {/* Top bar */}
                <div style={{
                    padding: '30px 50px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    opacity: topBarOpacity,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {logo && <Img src={logo} style={{ height: 26, borderRadius: 4, opacity: 0.6 }} />}
                        <div style={{
                            fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.4)',
                            letterSpacing: '0.12em', textTransform: 'uppercase',
                        }}>{title}</div>
                    </div>
                    <div style={{
                        padding: '5px 14px',
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: 16, color: 'rgba(255,255,255,0.3)', fontSize: 11,
                        letterSpacing: '0.15em', fontWeight: '500',
                    }}>
                        {String(sceneIdx + 1).padStart(2, '0')} / {String(safeScenes.length).padStart(2, '0')}
                    </div>
                </div>

                {/* Bottom scene text overlay — only visible during screenshot section */}
                <div style={{
                    position: 'absolute', bottom: 80, width: '100%',
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    opacity: hudOpacity,
                    transform: `translateY(${interpolate(hudOpacity, [0, 1], [12, 0])}px)`,
                }}>
                    <div style={{
                        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(40px)',
                        WebkitBackdropFilter: 'blur(40px)',
                        borderRadius: 20, padding: '20px 50px',
                        border: '1px solid rgba(255,255,255,0.06)',
                        textAlign: 'center',
                    }}>
                        <div style={{
                            fontSize: 46, fontWeight: '800', letterSpacing: '-0.02em',
                            background: 'linear-gradient(to bottom, #fff, rgba(255,255,255,0.6))',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                        }}>{currentScene.text}</div>
                        {currentScene.subtext && (
                            <div style={{
                                fontSize: 20, color: 'rgba(255,255,255,0.35)',
                                fontWeight: '400', marginTop: 8, letterSpacing: '0.03em',
                            }}>{currentScene.subtext}</div>
                        )}
                    </div>

                    {/* Progress bar */}
                    <div style={{
                        width: 350, height: 3, background: 'rgba(255,255,255,0.06)',
                        borderRadius: 2, marginTop: 24, overflow: 'hidden',
                    }}>
                        <div style={{
                            height: '100%', width: `${totalProgress * 100}%`,
                            background: `linear-gradient(to right, ${primaryColor}, ${accentColor})`,
                            boxShadow: `0 0 12px ${accentColor}66`,
                            borderRadius: 2,
                        }} />
                    </div>
                </div>
            </AbsoluteFill>

            {/* =========== LAYER 4: Cinematic Post-Processing =========== */}
            <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 20 }}>
                {/* Vignette */}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)',
                }} />

                {/* Letterbox bars for cinematic aspect ratio feel */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                    background: '#000',
                }} />
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
                    background: '#000',
                }} />

                {/* Subtle film grain */}
                <div style={{ opacity: 0.03, mixBlendMode: 'overlay', width: '100%', height: '100%' }}>
                    <svg width="100%" height="100%">
                        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" /></filter>
                        <rect width="100%" height="100%" filter="url(#grain)" opacity="0.5" />
                    </svg>
                </div>
            </AbsoluteFill>
        </AbsoluteFill>
    );
};
