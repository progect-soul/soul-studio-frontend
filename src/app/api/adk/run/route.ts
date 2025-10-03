import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { app_name, user_id, session_id, new_message, streaming, state_delta } = body

    if (!app_name || !user_id || !session_id || !new_message) {
      return NextResponse.json({
        error: 'app_name, user_id, session_id, and new_message are required'
      }, { status: 400 })
    }

    console.log('ADK run request:', { app_name, user_id, session_id, streaming, state_delta })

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
      streaming: streaming || false
    }

    // Only include state_delta if provided
    if (state_delta) {
      requestBody.state_delta = state_delta
    }

    // Use direct fetch to the correct endpoint
    const response = await fetch('http://127.0.0.1:8001/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`ADK run failed: ${response.status} ${response.statusText} - ${errorText}`)
    }

    const events = await response.json()

    console.log('ADK run completed, events:', events.length)
    return NextResponse.json(events)

  } catch (err) {
    console.error('ADK run error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
