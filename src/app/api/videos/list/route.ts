import { NextResponse } from 'next/server';

// Deprecated legacy endpoint: no direct ADK equivalent for listing videos.
// Return 410 Gone with guidance to use enhanced endpoints and session APIs.
export async function GET() {
  return NextResponse.json(
    {
      error: 'This endpoint is deprecated and no longer available',
      status: 410,
      message: 'Use /api/enhanced/generate-video to create videos. Retrieve state via ADK session APIs (/apps/{app}/users/{user}/sessions/{session}).',
    },
    { status: 410 },
  );
}
