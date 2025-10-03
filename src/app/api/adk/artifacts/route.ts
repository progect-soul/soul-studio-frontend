import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/adk/artifacts?app_name=X&user_id=Y&session_id=Z&artifact_name=W&version=V
 * Gets artifacts from ADK server
 * Proxies to ADK server's artifact endpoints
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const app_name = searchParams.get('app_name')
    const user_id = searchParams.get('user_id')
    const session_id = searchParams.get('session_id')
    const artifact_name = searchParams.get('artifact_name')
    const version = searchParams.get('version')

    if (!app_name || !user_id || !session_id) {
      return NextResponse.json({ 
        error: 'app_name, user_id, and session_id are required' 
      }, { status: 400 })
    }

    const adkBaseUrl = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'
    
    let url: string
    if (artifact_name) {
      // Get specific artifact
      if (version) {
        url = `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions/${session_id}/artifacts/${artifact_name}/versions/${version}`
      } else {
        url = `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions/${session_id}/artifacts/${artifact_name}`
      }
      console.log('Getting ADK artifact:', { app_name, user_id, session_id, artifact_name, version })
    } else {
      // List artifact names
      url = `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions/${session_id}/artifacts`
      console.log('Listing ADK artifacts:', { app_name, user_id, session_id })
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to get artifact(s): ${response.status} ${response.statusText} - ${errorText}`)
    }

    const result = await response.json()
    return NextResponse.json(result)

  } catch (err) {
    console.error('Error getting ADK artifact(s):', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * DELETE /api/adk/artifacts?app_name=X&user_id=Y&session_id=Z&artifact_name=W
 * Deletes an artifact
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const app_name = searchParams.get('app_name')
    const user_id = searchParams.get('user_id')
    const session_id = searchParams.get('session_id')
    const artifact_name = searchParams.get('artifact_name')

    if (!app_name || !user_id || !session_id || !artifact_name) {
      return NextResponse.json({ 
        error: 'app_name, user_id, session_id, and artifact_name are required' 
      }, { status: 400 })
    }

    const adkBaseUrl = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'
    
    console.log('Deleting ADK artifact:', { app_name, user_id, session_id, artifact_name })

    const response = await fetch(
      `${adkBaseUrl}/apps/${app_name}/users/${user_id}/sessions/${session_id}/artifacts/${artifact_name}`,
      {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to delete artifact: ${response.status} ${response.statusText} - ${errorText}`)
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    console.error('Error deleting ADK artifact:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

