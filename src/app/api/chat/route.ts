import { NextRequest } from "next/server";
import { adkClient, createMessage, generateUserId, extractTextFromEvent } from '@/lib/adk-client';

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { messages, locale, appName: appNameInput, userId: userIdInput, sessionId: sessionIdInput } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: "Messages array is required" }, { status: 400 });
    }

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return Response.json({ error: "Last message must be from user" }, { status: 400 });
    }

    const apps = await adkClient.listApps();
    if (apps.length === 0) {
      return Response.json({ error: "No ADK agents available" }, { status: 503 });
    }

    const preferredApp = 'soul_studio_app';
    const appName = appNameInput || (apps.includes(preferredApp) ? preferredApp : apps[0]);
    if (!appName) {
      return Response.json({ error: "No valid appName provided or available" }, { status: 400 });
    }
    console.log('[chat] Using ADK app:', appName);
    const userId = userIdInput || generateUserId();

    let sessionId = sessionIdInput as string | undefined;
    if (!sessionId) {
      const session = await adkClient.createSession(appName, userId, {
        initialState: {
          locale: locale || 'en',
          chat_context: {
            previous_messages: messages.slice(0, -1),
            current_locale: locale
          }
        }
      });
      sessionId = session.id;
    }

    let prompt = lastMessage.content;
    if (locale === 'ar') {
      prompt = `[Arabic conversation] ${prompt}`;
    }

    const message = createMessage(prompt);

    // Stream ADK events to the client as plain text deltas
    const upstream = await adkClient.runAgentStreaming({
      app_name: appName,
      user_id: userId,
      session_id: sessionId,
      new_message: message,
      streaming: true
    });

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const reader = upstream.getReader();
        const encoder = new TextEncoder();
        const pump = async () => {
          try {
            const { done, value } = await reader.read();
            if (done) {
              controller.close();
              return;
            }
            const text = extractTextFromEvent(value);
            if (text) controller.enqueue(encoder.encode(text));
            pump();
          } catch (e) {
            controller.error(e);
          }
        };
        pump();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no'
      }
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
