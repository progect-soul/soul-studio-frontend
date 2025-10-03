import { NextRequest, NextResponse } from 'next/server';

// Legacy endpoint shim: forwards to ADK-native /api/chat
export const maxDuration = 60;

interface GenerateRequestMessage {
  role: string;
  content: string;
}

interface GenerateRequestBody {
  messages: GenerateRequestMessage[];
}

export async function POST(request: NextRequest) {
  try {
    const { messages }: GenerateRequestBody = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    const url = new URL('/api/chat', request.url);
    const resp = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });

    const data = await resp.json();
    return NextResponse.json(data, { status: resp.status });
  } catch (error) {
    console.error('Error forwarding /generate to /api/chat:', error);
    const message = error instanceof Error ? error.message : 'Failed to process generate request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
