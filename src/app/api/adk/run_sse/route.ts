/**
 * Enhanced ADK SSE Streaming Route
 * 
 * Provides Server-Sent Events streaming with:
 * - Quality monitoring integration
 * - Multi-modal content support
 * - Enhanced error handling
 * - Connection health monitoring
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

    console.log('ADK Enhanced SSE request:', { 
      app_name, 
      user_id, 
      session_id, 
      state_delta,
      timestamp: new Date().toISOString()
    })

    // Build request body matching ADK RunAgentRequest schema
    const requestBody: {
      app_name: string
      user_id: string
      session_id: string
      new_message: any
      streaming: boolean
      state_delta?: Record<string, any>
    } = {
      app_name,
      user_id,
      session_id,
      new_message,
      streaming: true
    }

    // Include state_delta with enhanced configuration
    if (state_delta) {
      requestBody.state_delta = {
        ...state_delta,
        // Add streaming configuration
        streaming_config: {
          enable_quality_monitoring: true,
          enable_multimodal: true,
          ...state_delta.streaming_config
        }
      }
    } else {
      requestBody.state_delta = {
        streaming_config: {
          enable_quality_monitoring: true,
          enable_multimodal: true
        }
      }
    }

    // Get ADK server URL from environment
    const adkServerUrl = process.env.ADK_SERVER_URL || 'http://127.0.0.1:8001'

    // Get the streaming response directly from ADK server
    const response = await fetch(`${adkServerUrl}/run_sse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('ADK server error:', errorText)
      throw new Error(`ADK streaming failed: ${response.status} ${response.statusText}`)
    }

    if (!response.body) {
      throw new Error('No response body for streaming')
    }

    // Create enhanced SSE response headers
    const headers = new Headers()
    headers.set('Content-Type', 'text/event-stream')
    headers.set('Cache-Control', 'no-cache, no-transform')
    headers.set('Connection', 'keep-alive')
    headers.set('X-Accel-Buffering', 'no') // Disable nginx buffering
    headers.set('Access-Control-Allow-Origin', '*')
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers', 'Content-Type')
    
    // Add session identifier for tracking
    headers.set('X-Session-ID', session_id)
    headers.set('X-Stream-Start-Time', Date.now().toString())

    // Pass through the SSE stream from ADK server
    return new Response(response.body, { status: 200, headers })

  } catch (err) {
    console.error('ADK Enhanced SSE error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    
    return new Response(
      JSON.stringify({ 
        error: message,
        timestamp: new Date().toISOString()
      }),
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
