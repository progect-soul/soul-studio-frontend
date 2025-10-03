import { NextResponse } from 'next/server';

// Deprecated legacy endpoint: not compatible with ADK (missing app/user context).
// Use ADK session API: /apps/{app}/users/{user}/sessions/{session_id}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ session_id: string }> },
) {
  const { session_id } = await params;
  if (!session_id) {
    return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
  }
  return NextResponse.json(
    {
      error: 'This endpoint is deprecated and no longer available',
      status: 410,
      message:
        'Use ADK session API: /apps/{app}/users/{user}/sessions/{session_id} to retrieve status and state.',
      session_id,
    },
    { status: 410 },
  );
}
