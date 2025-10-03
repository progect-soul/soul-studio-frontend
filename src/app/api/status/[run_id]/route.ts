import { NextResponse } from 'next/server';

import { agentUrl } from '@/lib/server-proxy';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ run_id: string }> },
) {
  const { run_id } = await params;

  if (!run_id) {
    return NextResponse.json({ error: 'Run ID is required' }, { status: 400 });
  }

  try {
    const backendUrl = agentUrl(`/status/${run_id}`);
    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        accept: 'text/event-stream',
        'cache-control': 'no-cache',
      },
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return new Response(response.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control',
      },
    });
  } catch (error) {
    console.error('Error fetching generation status:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch status';
    const status = typeof message === 'string' && message.includes('404') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
