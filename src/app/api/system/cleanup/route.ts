import { NextResponse } from 'next/server';

import { proxyAgent, proxyResultToNextResponse } from '@/lib/server-proxy';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await proxyAgent('/system/cleanup', { json: body });
    return proxyResultToNextResponse(result);
  } catch (error) {
    console.error('Error cleaning up sessions:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
