import { NextRequest, NextResponse } from 'next/server';

// Legacy endpoint shim: forwards to enhanced ADK integration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Map legacy payload to enhanced endpoint shape
    const enhancedPayload = {
      topic: body.prompt || body.topic,
      duration: body.duration,
      visual_style: body.visual_style || body.style,
      target_audience: body.target_audience,
      emotion_tag: body.emotion_tag,
      quality_config: body.quality_config,
    };

    const url = new URL('/api/enhanced/generate-video', request.url);
    const resp = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enhancedPayload),
    });

    const data = await resp.json();
    return NextResponse.json(data, { status: resp.status });
  } catch (error) {
    console.error('Error forwarding /videos/generate to enhanced endpoint:', error);
    const message = error instanceof Error ? error.message : 'Failed to process request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
