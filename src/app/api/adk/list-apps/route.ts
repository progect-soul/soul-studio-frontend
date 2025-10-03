import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/adk/list-apps
 * Lists all available ADK apps/agents
 * Proxies to ADK server's /list-apps endpoint
 */
export async function GET(request: NextRequest) {
  try {
    const adkBaseUrl = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'
    
    console.log('Fetching available ADK apps from:', `${adkBaseUrl}/list-apps`)

    const response = await fetch(`${adkBaseUrl}/list-apps`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to list apps: ${response.status} ${response.statusText} - ${errorText}`)
    }

    const apps = await response.json()
    console.log('Available ADK apps:', apps)

    return NextResponse.json(apps)

  } catch (err) {
    console.error('Error listing ADK apps:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

