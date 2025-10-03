import { NextResponse } from 'next/server';

import { proxyAgent, proxyResultToNextResponse } from '@/lib/server-proxy';

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const result = await proxyAgent('/generate-speech', { json: { text } });
    return proxyResultToNextResponse(result);
  } catch (error) {
    console.error('Error proxying /generate-speech request:', error);
    const message = error instanceof Error ? error.message : 'Failed to generate speech';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
