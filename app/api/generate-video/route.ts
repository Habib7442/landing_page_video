import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateVoiceover } from '@/lib/tts';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const { url } = await req.json();

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 });
        }

        // 1. Scrape Landing Page with high quality
        const browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();
        
        // Use a standard high-end desktop viewport
        await page.setViewport({ width: 1440, height: 900 });
        
        // Set a realistic user agent
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
        
        // Inject CSS to hide scrollbars and experimental features for cleaner video
        await page.addStyleTag({
            content: `
                ::-webkit-scrollbar { display: none; }
                * { scroll-behavior: smooth !important; }
            `
        });

        // Wait a bit for animations to settle
        await new Promise(r => setTimeout(r, 2000));

        // Capture full page screenshot
        const fullPageScreenshot = await page.screenshot({ 
            fullPage: true, 
            encoding: 'base64',
            type: 'jpeg',
            quality: 90
        });

        const pageTitle = await page.title();
        
        // Extract richer metadata
        const metadata = await page.evaluate(() => {
            const getMeta = (name: string) => document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content') || '';
            const favicon = (document.querySelector('link[rel="icon"]') as HTMLLinkElement)?.href || '';
            
            return {
                description: getMeta('description') || getMeta('og:description'),
                ogImage: getMeta('og:image'),
                themeColor: getMeta('theme-color'),
                innerText: document.body.innerText.substring(0, 3000),
                links: Array.from(document.querySelectorAll('a')).slice(0, 10).map(a => a.innerText).filter(t => t.length > 2),
                favicon
            };
        });

        await browser.close();

        // 2. Use Gemini to Analyze and Generate a "Cinematic Script"
        const model = genAI.getGenerativeModel({ 
            model: "gemini-3-flash-preview"
        }); 
        
        const prompt = `
            You are a world-class Creative Director at a top video agency. 
            Analyze this landing page and create a unique "Animation DNA" blueprint for a 50-second brand film.
            
            Brand DNA:
            - Page Title: ${pageTitle}
            - Description: ${metadata.description}
            - Content Preview: ${metadata.innerText}
            - Theme Color: ${metadata.themeColor || 'auto-detect from brand'}
            
            IMPORTANT: Every brand MUST get a DIFFERENT animation combination. Use the brand's personality to decide.
            
            Output ONLY this JSON (no markdown, no explanation):
            {
               "title": "Brand name (1-3 words)",
               "tagline": "Elegant tagline (max 8 words)",
               "primaryColor": "#hex (brand's actual primary color)",
               "accentColor": "#hex (complementary accent)",
               
               "introStyle": "Choose ONE based on brand type:
                  - zoom-burst: for HIGH ENERGY brands (startups, gaming, crypto)
                  - fade-minimal: for ELEGANT brands (fashion, luxury, design agencies)
                  - glitch-reveal: for TECH/EDGY brands (AI, cybersecurity, developers)
                  - slide-cinematic: for CORPORATE brands (SaaS, finance, enterprise)
                  - particle-form: for CREATIVE brands (art, music, photography)",
                  
               "screenshotStyle": "Choose ONE:
                  - browser-3d: classic 3D browser mockup (best for SaaS/web apps)
                  - floating-card: dreamy floating card with shadow (best for portfolios/agencies)
                  - full-bleed: screenshot fills entire screen (best for visual/media brands)
                  - split-reveal: splits open from center (best for tech launches)
                  - perspective-tilt: dramatic rotating 3D angle (best for bold/innovation brands)",
                  
               "textStyle": "Choose ONE:
                  - typewriter: monospace typing effect (best for dev/hacker brands)
                  - word-cascade: words fall in one by one (best for storytelling brands)
                  - glitch-in: distorted glitch entry (best for edgy/disruptive brands)
                  - fade-blur: soft blur-to-focus (best for calm/wellness/luxury brands)
                  - scale-bounce: bouncy scale animation (best for fun/playful brands)",
                  
               "transitionType": "Choose ONE: fade | wipe | slide | flip | clock-wipe | iris",
               
               "backgroundStyle": "Choose ONE:
                  - noise-grid: floating dot grid (techy feel)
                  - wave-lines: animated sine waves (elegant feel) 
                  - geometric: rotating shapes (creative feel)
                  - gradient-morph: morphing color blobs (modern feel)
                  - particle-field: floating particles (premium feel)",
                  
               "outroStyle": "Choose ONE:
                  - logo-pulse: pulsing brand name + CTA button (energetic)
                  - fade-elegant: slow fade with accent line (sophisticated)
                  - zoom-out: camera pulls back dramatically (cinematic)
                  - slide-away: content slides up, CTA enters from below (dynamic)",
                  
               "colorMood": "Choose ONE:
                  - neon: glowing neon colors with bloom effects (tech/gaming)
                  - pastel: soft muted colors (wellness/lifestyle)
                  - monochrome: black & white with white accents (minimal/luxury)
                  - duotone: two-color scheme (creative/bold)
                  - vibrant: rich saturated colors (energy/startup)",
                  
               "scenes": [
                 { "text": "Hook line (max 4 words)", "subtext": "detail (max 6 words)", "narration": "One captivating sentence spoken during this scene (8-15 words)", "timing": 0, "duration": 150 },
                 { "text": "Brand purpose", "subtext": "detail", "narration": "...", "timing": 150, "duration": 150 },
                 { "text": "Feature 1", "subtext": "detail", "narration": "...", "timing": 300, "duration": 150 },
                 { "text": "Feature 2", "subtext": "detail", "narration": "...", "timing": 450, "duration": 150 },
                 { "text": "Feature 3", "subtext": "detail", "narration": "...", "timing": 600, "duration": 150 },
                 { "text": "Social proof", "subtext": "detail", "narration": "...", "timing": 750, "duration": 150 },
                 { "text": "Emotional hook", "subtext": "detail", "narration": "...", "timing": 900, "duration": 150 },
                 { "text": "Differentiator", "subtext": "detail", "narration": "...", "timing": 1050, "duration": 150 },
                 { "text": "CTA", "subtext": "final push", "narration": "...", "timing": 1300, "duration": 180 }
               ]
            }
            
            CRITICAL RULES:
            1. NEVER use the same combination twice. Analyze the brand deeply.
            2. A fintech startup should look COMPLETELY different from a yoga studio.
            3. primaryColor and accentColor MUST be valid 6-digit hex codes starting with #
            4. Scene timings must fit within 1500 frames total.
            5. Scene texts: max 4 words. Subtexts: max 6 words.
            6. Each scene's "narration" is spoken aloud by a voiceover. Write like a premium Apple narrator.
               Narrations must be 8-15 words each, feel cinematic and inspiring, NOT salesy.
               Together all narrations should tell a cohesive brand story when heard in sequence.
            7. Only return raw JSON.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const videoData = JSON.parse(text.replace(/```json|```/g, '').trim());

        // Generate TTS audio for each scene in parallel
        let sceneAudioUrls: string[] = [];
        if (videoData.scenes && videoData.scenes.length > 0) {
            try {
                console.log(`Generating TTS for ${videoData.scenes.length} scenes...`);
                sceneAudioUrls = await Promise.all(
                    videoData.scenes.map(async (scene: any) => {
                        if (scene.narration && scene.narration !== "...") {
                            const audio = await generateVoiceover(scene.narration);
                            return audio || "";
                        }
                        return "";
                    })
                );
                console.log('Per-scene TTS generation complete');
            } catch (ttsError) {
                console.error('TTS generation failed (non-fatal):', ttsError);
            }
        }

        return NextResponse.json({
            success: true,
            videoData: {
                ...videoData,
                screenshot: `data:image/jpeg;base64,${fullPageScreenshot}`,
                logo: metadata.favicon,
                originalTitle: pageTitle,
                sceneAudioUrls,
            }
        });

    } catch (error: any) {
        console.error("Error in API:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
