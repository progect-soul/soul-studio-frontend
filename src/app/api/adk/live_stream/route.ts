/**
 * ADK Live Streaming API Route
 * 
 * Provides WebSocket-based streaming endpoint for bidirectional communication
 * with the ADK agent server.
 */

import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { app_name, user_id, session_id, new_message, state_delta } = body

    if (!app_name || !user_id || !session_id || !new_message) {
      return new Response(
        JSON.stringify({
          error: 'app_name, user_id, session_id, and new_message are required'
        }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    console.log('ADK Live Stream request:', { app_name, user_id, session_id, state_delta })

    // Build request body matching ADK RunAgentRequest schema
    const requestBody = {
      app_name,
      user_id,
      session_id,
      new_message,
      streaming: true,
      ...(state_delta && { state_delta })
    }

    // For WebSocket upgrade, we need to return connection info
    // The actual WebSocket connection is handled client-side
    // This endpoint initiates the streaming session
    
    const adkServerUrl = process.env.ADK_SERVER_URL || 'http://127.0.0.1:8001'
    const response = await fetch(`${adkServerUrl}/run_sse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      throw new Error(`ADK server error: ${response.statusText}`)
    }

    if (!response.body) {
      throw new Error('No response body from ADK server')
    }

    // Create SSE response with enhanced headers
    const headers = new Headers()
    headers.set('Content-Type', 'text/event-stream')
    headers.set('Cache-Control', 'no-cache, no-transform')
    headers.set('Connection', 'keep-alive')
    headers.set('X-Accel-Buffering', 'no')
    headers.set('Access-Control-Allow-Origin', '*')
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers', 'Content-Type')

    // Pass through the SSE stream from ADK server
    return new Response(response.body, { status: 200, headers })

  } catch (err) {
    console.error('ADK Live Stream error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

