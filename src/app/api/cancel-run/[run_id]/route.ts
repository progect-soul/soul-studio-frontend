import { NextResponse } from 'next/server';

import { proxyAgent, proxyResultToNextResponse } from '@/lib/server-proxy';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ run_id: string }> },
) {
  const { run_id } = await params;

  if (!run_id) {
    return NextResponse.json({ error: 'Run ID is required' }, { status: 400 });
  }

  try {
    const result = await proxyAgent(`/cancel-run/${run_id}`, {
      method: 'POST',
      json: {},
    });

    return proxyResultToNextResponse(result);
  } catch (error) {
    console.error('Error cancelling run:', error);
    const message = error instanceof Error ? error.message : 'Failed to cancel run';
    const status = typeof message === 'string' && message.includes('404') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
