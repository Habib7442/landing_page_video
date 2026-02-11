import React from 'react';
import { Composition } from 'remotion';
import { Main } from './Main';
import { MainProps } from './types';

export const LandingPageVideo: React.FC = () => {
    return (
        <>
            <Composition
                id="LandingVideo"
                component={Main as any}
                durationInFrames={1500}
                fps={30}
                width={1920}
                height={1080}
                defaultProps={{
                    title: "BrandForge",
                    tagline: "Build brands that matter.",
                    primaryColor: "#6366f1",
                    accentColor: "#ec4899",
                    screenshot: "",
                    logo: "",
                    voiceoverAudio: "",
                    sceneAudioUrls: [],
                    introStyle: "zoom-burst",
                    screenshotStyle: "browser-3d",
                    textStyle: "word-cascade",
                    transitionType: "fade",
                    backgroundStyle: "particle-field",
                    outroStyle: "logo-pulse",
                    colorMood: "vibrant",
                    scenes: [
                        { text: "Welcome to Future", subtext: "The AI Revolution", timing: 0, duration: 150 },
                        { text: "Unlimited Scale", subtext: "Grow without limits", timing: 150, duration: 150 },
                        { text: "Instant Results", subtext: "Zero lag generation", timing: 300, duration: 150 },
                    ],
                }}
            />
        </>
    );
};
