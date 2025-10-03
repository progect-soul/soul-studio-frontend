import { NextResponse, NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const backendUrl = process.env.NEXT_PUBLIC_AGENT_BACKEND_URL;
  if (!backendUrl) {
    console.error("Error: NEXT_PUBLIC_AGENT_BACKEND_URL environment variable is not set.");
    return NextResponse.json({ error: 'Backend service URL is not configured.' }, { status: 500 });
  }

  const assistantEndpoint = `${backendUrl}/chat`;

  // 1. Get Authorization token from the incoming request header
  const authorizationHeader = request.headers.get('Authorization');
  if (!authorizationHeader) {
    console.warn("Missing Authorization header in request to /api/gemini/assistant");
    return NextResponse.json({ error: 'Authorization token is required.' }, { status: 401 });
  }

  try {
    // 2. Get the request body from the frontend
    const body = await request.json();
    console.log("Forwarding request to backend:", assistantEndpoint, "Payload:", JSON.stringify(body, null, 2));

    // 3. Make the POST request to the Python backend
    const backendResponse = await fetch(assistantEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authorizationHeader, // Forward the token
      },
      body: JSON.stringify(body), // Forward the payload
    });

    // 4. Handle the response from the backend
    const responseData = await backendResponse.json();

    if (!backendResponse.ok) {
      console.error(`Backend error (${backendResponse.status}):`, responseData);
      // Forward the backend's error message and status if possible
      return NextResponse.json(
        { error: responseData.detail || responseData.error || `Backend request failed with status ${backendResponse.status}` },
        { status: backendResponse.status }
      );
    }

    console.log("Received successful response from backend:", responseData);
    // 5. Return the successful backend response to the frontend
    return NextResponse.json(responseData);

  } catch (error) {
    console.error("Error in /api/gemini/assistant proxy route:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: `Failed to process assistant request via backend: ${errorMessage}` }, { status: 500 });
  }
}