import { NextResponse } from 'next/server';

import { proxyAgent, proxyResultToNextResponse } from '@/lib/server-proxy';

export async function GET() {
  try {
    const result = await proxyAgent('/system/stats');

    if (!result.ok) {
      return proxyResultToNextResponse(result);
    }

    const payload = typeof result.data === 'object' && result.data !== null
      ? {
          ...(result.data as Record<string, unknown>),
          frontend_timestamp: new Date().toISOString(),
        }
      : {
          data: result.data,
          frontend_timestamp: new Date().toISOString(),
        };

    return NextResponse.json(payload, { status: result.status });
  } catch (error) {
    console.error('System stats API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
