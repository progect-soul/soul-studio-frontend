import { NextResponse } from 'next/server';

// Simple health check endpoint for the frontend API routes.
// Returns 200 OK with a small JSON payload so the frontend can
// verify that the Next.js backend is running.

export async function GET() {
  return NextResponse.json({ status: 'ok' });
}
