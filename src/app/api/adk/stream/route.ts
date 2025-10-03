import { NextRequest } from 'next/server';

// Server-Sent Events endpoint for Soul Studio streaming
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get('session_id');
  const prompt = searchParams.get('prompt');

  if (!sessionId || !prompt) {
    return new Response(
      JSON.stringify({ error: 'Missing session_id or prompt' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Create a ReadableStream for Server-Sent Events
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      
      // Send initial connection event
      const sendEvent = (data: any) => {
        const eventData = `data: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(eventData));
      };

      // Mock streaming events for demonstration
      const mockEvents = [
        {
          id: `event-1-${Date.now()}`,
          agent: 'search_research_agent',
          content: 'Researching topic: ' + prompt,
          timestamp: Date.now(),
          type: 'streaming',
          metadata: { token_count: 150 }
        },
        {
          id: `event-2-${Date.now()}`,
          agent: 'story_creation_agent',
          content: 'Creating compelling story structure...',
          timestamp: Date.now(),
          type: 'streaming',
          metadata: { token_count: 300 }
        },
        {
          id: `event-3-${Date.now()}`,
          agent: 'media_generation_agent',
          content: 'Generating images and visual assets...',
          timestamp: Date.now(),
          type: 'streaming',
          metadata: { token_count: 200 }
        },
        {
          id: `event-4-${Date.now()}`,
          agent: 'audio_generation_agent',
          content: 'Creating professional narration...',
          timestamp: Date.now(),
          type: 'streaming',
          metadata: { token_count: 180, duration: 8.5 }
        },
        {
          id: `event-5-${Date.now()}`,
          agent: 'sfx_generation_agent',
          content: 'Adding sound effects and music...',
          timestamp: Date.now(),
          type: 'streaming',
          metadata: { token_count: 120, duration: 8.5 }
        },
        {
          id: `event-6-${Date.now()}`,
          agent: 'sync_validation_agent',
          content: 'Validating audio/video synchronization...',
          timestamp: Date.now(),
          type: 'sync_validation',
          metadata: { sync_status: 'perfect', quality_score: 95 }
        },
        {
          id: `event-7-${Date.now()}`,
          agent: 'video_assembly_agent',
          content: 'Assembling final video with perfect sync...',
          timestamp: Date.now(),
          type: 'streaming',
          metadata: { token_count: 250 }
        },
        {
          id: `event-8-${Date.now()}`,
          agent: 'quality_validation_agent',
          content: 'Performing final quality check...',
          timestamp: Date.now(),
          type: 'quality_check',
          metadata: { quality_score: 98 }
        },
        {
          id: `event-9-${Date.now()}`,
          agent: 'system',
          content: 'Video generation completed successfully!',
          timestamp: Date.now(),
          type: 'complete',
          metadata: { 
            video_url: '/api/videos/generated-video.mp4',
            total_duration: 30,
            quality_score: 98,
            sync_status: 'perfect'
          }
        }
      ];

      // Send events with delays to simulate real-time streaming
      let eventIndex = 0;
      const sendNextEvent = () => {
        if (eventIndex < mockEvents.length) {
          sendEvent(mockEvents[eventIndex]);
          eventIndex++;
          setTimeout(sendNextEvent, 2000 + Math.random() * 3000); // 2-5 second delays
        } else {
          // Send completion event
          sendEvent({
            id: `complete-${Date.now()}`,
            type: 'complete',
            message: 'Streaming completed',
            session_id: sessionId
          });
          controller.close();
        }
      };

      // Start sending events
      sendNextEvent();
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, prompt, duration, resolution, mode } = body;

    // Redirect to GET with query parameters
    const url = new URL('/api/adk/stream', request.url);
    url.searchParams.set('session_id', session_id);
    url.searchParams.set('prompt', prompt);
    if (duration) url.searchParams.set('duration', duration);
    if (resolution) url.searchParams.set('resolution', resolution);
    if (mode) url.searchParams.set('mode', mode);

    return Response.redirect(url);
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Invalid request body' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
