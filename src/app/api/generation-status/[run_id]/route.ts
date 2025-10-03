import { NextRequest, NextResponse } from 'next/server';

import { adkUrl } from '@/lib/server-proxy';

// Enhanced-compatible status endpoint:
// - If app and user are provided as query params, fetch ADK session state directly
// - Otherwise, this is a deprecated legacy endpoint and will return 410 Gone
export async function GET(request: NextRequest, { params }: { params: Promise<{ run_id: string }> }) {
  const { run_id } = await params;
  if (!run_id) {
    return NextResponse.json({ error: 'Run ID is required' }, { status: 400 });
  }

  const url = new URL(request.url);
  const app = url.searchParams.get('app');
  const user = url.searchParams.get('user');

  if (app && user) {
    try {
      // Proxy to ADK session endpoint
      const sessionUrl = adkUrl(`/apps/${encodeURIComponent(app)}/users/${encodeURIComponent(user)}/sessions/${encodeURIComponent(run_id)}`);
      const resp = await fetch(sessionUrl);
      if (!resp.ok) {
        const err = await resp.text();
        return NextResponse.json({ error: `ADK session fetch failed: ${resp.status} ${resp.statusText}`, detail: err }, { status: resp.status });
      }
      const session = await resp.json();
      return NextResponse.json({
        status: 'ok',
        session_id: run_id,
        app,
        user,
        state: session.state,
        quality_metrics: session.state?.quality_metrics || undefined,
      });
    } catch (error) {
      console.error('Enhanced status fetch failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to fetch ADK session';
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return NextResponse.json(
    {
      error: 'This legacy endpoint requires app and user query params for ADK',
      status: 410,
      message: 'Call /api/generation-status/[run_id]?app={app}&user={user} or use /api/enhanced endpoints',
    },
    { status: 410 },
  );
}
