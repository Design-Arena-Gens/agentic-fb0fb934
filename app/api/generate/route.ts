import { NextRequest, NextResponse } from 'next/server';
import { generateDeck, type GeneratorOptions } from '@/lib/generator';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const options: GeneratorOptions = {
      topic: String(body.topic ?? ''),
      audience: String(body.audience ?? ''),
      tone: (body.tone ?? 'professional') as GeneratorOptions['tone'],
      slideCount: Number(body.slideCount ?? 8),
      includeNotes: Boolean(body.includeNotes ?? true),
    };

    const deck = generateDeck(options);
    return NextResponse.json(deck);
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
