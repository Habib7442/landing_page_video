import { NextRequest, NextResponse } from 'next/server';
import { generateVoiceover } from '@/lib/tts';

export async function POST(req: NextRequest) {
    try {
        const { script } = await req.json();

        if (!script || typeof script !== 'string') {
            return NextResponse.json({ error: 'Script text is required' }, { status: 400 });
        }

        const audio = await generateVoiceover(script);

        if (!audio) {
            return NextResponse.json({ error: 'TTS generation failed' }, { status: 500 });
        }

        return NextResponse.json({ success: true, audio });

    } catch (error: any) {
        console.error('TTS Route Error:', error);
        return NextResponse.json({ error: error.message || 'TTS generation failed' }, { status: 500 });
    }
}
