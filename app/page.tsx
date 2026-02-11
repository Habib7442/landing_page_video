"use client";

import React, { useState } from 'react';
import { Player } from '@remotion/player';
import { Main } from '@/remotion/Main';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Video, Globe, Sparkles, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [videoData, setVideoData] = useState<any>(null);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!url) return;
        setLoading(true);
        setError('');
        try {
            const response = await fetch('/api/generate-video', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });
            const data = await response.json();
            if (data.success) {
                setVideoData(data.videoData);
            } else {
                setError(data.error || 'Failed to generate video');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#020202] text-white selection:bg-blue-500/30">
            {/* Background Glow */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
            </div>

            <div className="container mx-auto px-4 py-20 relative z-10">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
                        <Sparkles className="w-4 h-4" />
                        <span>AI-Powered Video Generation</span>
                    </div>
                    <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
                        Landing to Video
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light">
                        Transform any landing page into a stunning cinematic video programmatically using 
                        <span className="text-white font-medium"> Remotion</span> and <span className="text-white font-medium">Gemini 3 Flash</span>.
                    </p>
                </motion.div>

                {!videoData ? (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="max-w-3xl mx-auto relative z-20"
                    >
                        <Card className="bg-zinc-900/60 border-white/10 backdrop-blur-3xl p-10 shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden relative group rounded-[32px]">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                            <CardHeader className="p-0 mb-10 relative z-10">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                                        <Globe className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-3xl font-bold text-white tracking-tight">
                                            Cinematic Studio
                                        </CardTitle>
                                        <CardDescription className="text-zinc-400 text-lg">
                                            Transform any URL into a high-end scrolling cinematic.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0 space-y-8 relative z-10">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-end px-1">
                                        <Label htmlFor="url-input" className="text-zinc-400 font-medium">Target URL</Label>
                                        <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Auto-Scrape Enabled</span>
                                    </div>
                                    <Input
                                        id="url-input"
                                        type="url"
                                        autoFocus
                                        placeholder="https://your-brand.com"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        className="h-20 bg-black/60 border-white/5 text-white placeholder:text-zinc-700 focus:border-blue-500/40 focus:ring-8 focus:ring-blue-500/5 transition-all text-2xl rounded-[20px] px-8 font-light"
                                    />
                                </div>
                                <Button 
                                    onClick={handleGenerate} 
                                    disabled={loading || !url}
                                    className="w-full h-20 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-2xl rounded-[20px] transition-all shadow-2xl shadow-blue-500/20 active:scale-[0.97] group/btn flex items-center justify-center gap-4 border-t border-white/20"
                                >
                                    {loading ? (
                                        <>
                                            <div className="flex gap-1">
                                                <motion.div animate={{ opacity:[0,1,0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 rounded-full bg-white" />
                                                <motion.div animate={{ opacity:[0,1,0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 rounded-full bg-white" />
                                                <motion.div animate={{ opacity:[0,1,0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 rounded-full bg-white" />
                                            </div>
                                            Analyzing Brand DNA...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-7 h-7 group-hover/btn:rotate-12 transition-transform text-blue-200" />
                                            Generate Cinematic
                                        </>
                                    )}
                                </Button>
                                {error && (
                                    <p className="text-red-400 text-sm text-center font-medium bg-red-400/5 py-4 rounded-2xl border border-red-400/10">
                                        {error}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                        
                        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { title: "Scrollytelling", desc: "Full-page vertical cinematic scrolls" },
                                { title: "AI Scripting", desc: "Gemini writes a premium brand hook" },
                                { title: "Cinematic Grade", desc: "Grain, lighting, and glassmorphism" }
                            ].map((item, i) => (
                                <div key={i} className="p-8 rounded-[24px] border border-white/5 bg-white/[0.02] backdrop-blur-sm group hover:bg-white/[0.04] transition-all">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    </div>
                                    <div className="font-bold mb-2 text-white text-lg tracking-tight">{item.title}</div>
                                    <div className="text-sm text-zinc-500 leading-relaxed font-light">{item.desc}</div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-6xl mx-auto space-y-10"
                    >
                        <div className="flex items-center justify-between px-2">
                            <Button 
                                variant="ghost" 
                                onClick={() => setVideoData(null)}
                                className="hover:bg-white/5 text-zinc-400 group"
                            >
                                <span className="group-hover:-translate-x-1 transition-transform mr-2">←</span> 
                                Craft New Masterpiece
                            </Button>
                            <div className="flex gap-4">
                                <div className="px-5 py-2.5 bg-zinc-900/80 border border-white/10 rounded-full text-zinc-300 text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: videoData.primaryColor }} />
                                    {videoData.introStyle || 'premium'} 
                                </div>
                            </div>
                        </div>

                        <div className="aspect-video w-full rounded-[40px] overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.8)] border border-white/10 bg-zinc-950 relative">
                            <Player
                                component={Main}
                                inputProps={videoData}
                                durationInFrames={1500}
                                fps={30}
                                compositionWidth={1920}
                                compositionHeight={1080}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                }}
                                controls
                                loop
                            />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                             <div className="md:col-span-3 p-10 rounded-[32px] bg-white/[0.02] border border-white/10 backdrop-blur-md">
                                <div className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.3em] mb-4">AI Cinematic Script</div>
                                <div className="space-y-6">
                                    {videoData.scenes.map((scene: any, i: number) => (
                                        <div key={i} className="flex gap-6 items-start group">
                                            <div className="text-blue-500/40 text-sm font-mono mt-1 font-bold">0{i+1}</div>
                                            <div className="text-xl text-zinc-300 font-light group-hover:text-white transition-colors">
                                                {scene.text}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                             </div>
                             <div className="p-8 rounded-[32px] bg-gradient-to-br from-blue-600/10 to-indigo-600/10 border border-blue-500/20">
                                <div className="text-[10px] text-blue-400 font-black uppercase tracking-[0.3em] mb-4">Visual DNA</div>
                                <div className="space-y-6">
                                    <div>
                                        <div className="text-xs text-zinc-500 mb-2 uppercase tracking-widest">Brand Name</div>
                                        <div className="text-lg font-bold text-white">{videoData.title}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-zinc-500 mb-2 uppercase tracking-widest">Accent</div>
                                        <div className="w-full h-8 rounded-lg" style={{ backgroundColor: videoData.accentColor }} />
                                    </div>
                                </div>
                             </div>
                        </div>
                    </motion.div>
                )}
            </div>
            
            <footer className="py-10 border-t border-white/5 text-center text-gray-600 text-sm">
                Built with Puppeteer, Gemini 3 Flash, and Remotion
            </footer>
        </main>
    );
}
