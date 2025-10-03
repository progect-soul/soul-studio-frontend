import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/adk/sessions
 * Creates a new ADK session
 * Proxies to ADK server's /apps/{app_name}/users/{user_id}/sessions endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { app_name, user_id, session_id, state, events } = body

    if (!app_name || !user_id) {
      return NextResponse.json({ 
        error: 'app_name and user_id are required' 
      }, { status: 400 })
    }

    const adkBaseUrl = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'
    
    console.log('Creating ADK session:', { app_name, user_id, session_id })

    // Build request body matching ADK CreateSessionRequest schema
    const requestBody: {
      session_id?: string
      state?: Record<string, any>
      events?: any[]
    } = {}

    if (session_id) {
      requestBody.session_id = session_id
    }
    if (state) {
      requestBody.state = state
    }
    if (events) {
      requestBody.events = events
    }

    const response = await fetch(
      `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to create session: ${response.status} ${response.statusText} - ${errorText}`)
    }

    const session = await response.json()
    console.log('Session created:', session.id)

    return NextResponse.json(session)

  } catch (err) {
    console.error('Error creating ADK session:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * GET /api/adk/sessions?app_name=X&user_id=Y&session_id=Z
 * Gets an existing ADK session or lists sessions
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const app_name = searchParams.get('app_name')
    const user_id = searchParams.get('user_id')
    const session_id = searchParams.get('session_id')

    if (!app_name || !user_id) {
      return NextResponse.json({ 
        error: 'app_name and user_id are required' 
      }, { status: 400 })
    }

    const adkBaseUrl = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'

    let url: string
    if (session_id) {
      // Get specific session
      url = `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions/${session_id}`
      console.log('Getting ADK session:', { app_name, user_id, session_id })
    } else {
      // List sessions
      url = `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions`
      console.log('Listing ADK sessions:', { app_name, user_id })
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to get session(s): ${response.status} ${response.statusText} - ${errorText}`)
    }

    const result = await response.json()
    return NextResponse.json(result)

  } catch (err) {
    console.error('Error getting ADK session(s):', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * DELETE /api/adk/sessions?app_name=X&user_id=Y&session_id=Z
 * Deletes an ADK session
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const app_name = searchParams.get('app_name')
    const user_id = searchParams.get('user_id')
    const session_id = searchParams.get('session_id')

    if (!app_name || !user_id || !session_id) {
      return NextResponse.json({ 
        error: 'app_name, user_id, and session_id are required' 
      }, { status: 400 })
    }

    const adkBaseUrl = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'
    
    console.log('Deleting ADK session:', { app_name, user_id, session_id })

    const response = await fetch(
      `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions/${session_id}`,
      {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to delete session: ${response.status} ${response.statusText} - ${errorText}`)
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    console.error('Error deleting ADK session:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

