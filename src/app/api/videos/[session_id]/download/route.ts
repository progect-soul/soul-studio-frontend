import { NextResponse } from 'next/server';

import { proxyAdk } from '@/lib/server-proxy';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ session_id: string }> },
) {
  const { session_id } = await params;

  if (!session_id) {
    return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
  }

  try {
    const result = await proxyAdk(`/status/${session_id}`);

    if (!result.ok) {
      const payload = typeof result.error === 'object' && result.error !== null
        ? result.error
        : { error: result.error || `Session ${session_id} not found or incomplete` };

      const status = result.status === 404 ? 404 : result.status || 500;
      return NextResponse.json(payload, { status });
    }

    const statusData = result.data as Record<string, unknown> | undefined;
    const finalVideoPath =
      statusData?.final_report?.['final_video_path'] ?? statusData?.['final_video_path'];

    if (!finalVideoPath || typeof finalVideoPath !== 'string') {
      return NextResponse.json({ error: 'Video not ready for download' }, { status: 404 });
    }

    return NextResponse.json({
      download_url: finalVideoPath,
      session_id,
      status: 'ready',
    });
  } catch (error) {
    console.error(`Error getting download info for session ${session_id}:`, error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
