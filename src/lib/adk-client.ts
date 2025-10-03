import type { paths } from './api-types'

// Base configuration
const ADK_BASE_URL = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'

// Type definitions for common ADK structures
export interface ADKMessage {
  parts: Array<{ text: string }>
  role: 'user' | 'model'
}

export interface ADKRunRequest {
  app_name: string
  user_id: string
  session_id: string
  new_message: ADKMessage
  streaming?: boolean
  state_delta?: Record<string, any>
}

export interface ADKEvent {
  content?: ADKMessage[]
  usage_metadata?: {
    candidates_token_count: number
    prompt_token_count: number
    total_token_count: number
  }
  invocation_id?: string
  author?: string
  actions?: {
    state_delta?: Record<string, any>
    artifact_delta?: Record<string, any>
    requested_auth_configs?: Record<string, any>
  }
  id?: string
  timestamp?: number
}

export interface ADKSession {
  id: string
  userId: string
  appName: string
  state: Record<string, any>
  lastUpdateTime: number
  events: ADKEvent[]
}

// Typed API client class
export class ADKClient {
  private baseUrl: string

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || ADK_BASE_URL
  }

  // List available apps
  async listApps(): Promise<string[]> {
    try {
      console.log('Listing available ADK apps')
      const response = await fetch(`${this.baseUrl}/list-apps`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to list apps: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const apps = await response.json()
      console.log('Available apps:', apps)
      return apps
    } catch (error) {
      console.error('Error listing apps:', error)
      throw error
    }
  }

  // Create a new session
  async createSession(
    appName: string,
    userId: string,
    options?: {
      sessionId?: string
      initialState?: Record<string, any>
      events?: any[]
    }
  ): Promise<ADKSession> {
    try {
      console.log(`Creating session for app: ${appName}, user: ${userId}`)

      const requestBody: {
        session_id?: string
        state?: Record<string, any>
        events?: any[]
      } = {}

      if (options?.sessionId) {
        requestBody.session_id = options.sessionId
      }
      if (options?.initialState) {
        requestBody.state = options.initialState
      }
      if (options?.events) {
        requestBody.events = options.events
      }

      console.log('Session request body:', requestBody)

      const response = await fetch(`${this.baseUrl}/apps/${appName}/users/${userId}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to create session: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const result = await response.json()
      console.log('Session created:', result)
      return result
    } catch (error) {
      console.error('Error creating session:', error)
      throw error
    }
  }

  // Get existing session
  async getSession(appName: string, userId: string, sessionId: string): Promise<ADKSession> {
    const response = await fetch(`${this.baseUrl}/apps/${appName}/users/${userId}/sessions/${sessionId}`)

    if (!response.ok) {
      throw new Error(`Failed to get session: ${response.statusText}`)
    }

    return response.json()
  }

  // List sessions for a user
  async listSessions(appName: string, userId: string): Promise<ADKSession[]> {
    try {
      console.log(`Listing sessions for app: ${appName}, user: ${userId}`)
      const response = await fetch(`${this.baseUrl}/apps/${appName}/users/${userId}/sessions`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to list sessions: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const sessions = await response.json()
      return sessions
    } catch (error) {
      console.error('Error listing sessions:', error)
      throw error
    }
  }

  // Delete a session
  async deleteSession(appName: string, userId: string, sessionId: string): Promise<void> {
    try {
      console.log(`Deleting session: ${sessionId}`)
      const response = await fetch(`${this.baseUrl}/apps/${appName}/users/${userId}/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to delete session: ${response.status} ${response.statusText} - ${errorText}`)
      }
    } catch (error) {
      console.error('Error deleting session:', error)
      throw error
    }
  }

  // List artifact names for a session
  async listArtifacts(appName: string, userId: string, sessionId: string): Promise<string[]> {
    try {
      console.log(`Listing artifacts for session: ${sessionId}`)
      const response = await fetch(
        `${this.baseUrl}/apps/${appName}/users/${userId}/sessions/${sessionId}/artifacts`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to list artifacts: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const artifacts = await response.json()
      return artifacts
    } catch (error) {
      console.error('Error listing artifacts:', error)
      throw error
    }
  }

  // Load a specific artifact
  async loadArtifact(
    appName: string,
    userId: string,
    sessionId: string,
    artifactName: string,
    version?: number
  ): Promise<any> {
    try {
      console.log(`Loading artifact: ${artifactName}`, version ? `version ${version}` : '')

      let url = `${this.baseUrl}/apps/${appName}/users/${userId}/sessions/${sessionId}/artifacts/${artifactName}`
      if (version !== undefined) {
        url += `/versions/${version}`
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to load artifact: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const artifact = await response.json()
      return artifact
    } catch (error) {
      console.error('Error loading artifact:', error)
      throw error
    }
  }

  // Delete an artifact
  async deleteArtifact(
    appName: string,
    userId: string,
    sessionId: string,
    artifactName: string
  ): Promise<void> {
    try {
      console.log(`Deleting artifact: ${artifactName}`)
      const response = await fetch(
        `${this.baseUrl}/apps/${appName}/users/${userId}/sessions/${sessionId}/artifacts/${artifactName}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' }
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to delete artifact: ${response.status} ${response.statusText} - ${errorText}`)
      }
    } catch (error) {
      console.error('Error deleting artifact:', error)
      throw error
    }
  }

  // Run agent (single turn)
  async runAgent(request: ADKRunRequest): Promise<ADKEvent[]> {
    try {
      console.log('Running agent with request:', request)

      // Build request body matching ADK RunAgentRequest schema
      const requestBody: {
        app_name: string
        user_id: string
        session_id: string
        new_message: any
        streaming: boolean
        state_delta?: Record<string, any>
      } = {
        app_name: request.app_name,
        user_id: request.user_id,
        session_id: request.session_id,
        new_message: request.new_message,
        streaming: request.streaming || false
      }

      // Only include state_delta if provided
      if (request.state_delta) {
        requestBody.state_delta = request.state_delta
      }

      console.log('Agent run request body:', requestBody)

      const response = await fetch(`${this.baseUrl}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Agent run failed: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const result = await response.json()
      console.log('Agent run result:', result)
      return result
    } catch (error) {
      console.error('Error running agent:', error)
      throw error
    }
  }

  // Run agent with streaming (SSE)
  async runAgentStreaming(request: ADKRunRequest): Promise<ReadableStream<ADKEvent>> {
    // Build request body matching ADK RunAgentRequest schema
    const requestBody: {
      app_name: string
      user_id: string
      session_id: string
      new_message: any
      streaming: boolean
      state_delta?: Record<string, any>
    } = {
      app_name: request.app_name,
      user_id: request.user_id,
      session_id: request.session_id,
      new_message: request.new_message,
      streaming: true
    }

    // Only include state_delta if provided
    if (request.state_delta) {
      requestBody.state_delta = request.state_delta
    }

    const response = await fetch(`${this.baseUrl}/run_sse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      throw new Error(`Streaming agent run failed: ${response.statusText}`)
    }

    if (!response.body) {
      throw new Error('No response body for streaming')
    }

    // Transform SSE stream to ADKEvent stream
    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    return new ReadableStream<ADKEvent>({
      start(controller) {
        function pump(): Promise<void> {
          return reader.read().then(({ done, value }) => {
            if (done) {
              controller.close()
              return
            }

            const chunk = decoder.decode(value)
            const lines = chunk.split('\n')

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const eventData = JSON.parse(line.slice(6))
                  controller.enqueue(eventData)
                } catch (e) {
                  console.warn('Failed to parse SSE event:', line)
                }
              }
            }

            return pump()
          })
        }

        return pump()
      }
    })
  }

  // Get debug trace for an event
  async getTrace(eventId: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/debug/trace/${eventId}`)

    if (!response.ok) {
      throw new Error(`Failed to get trace: ${response.statusText}`)
    }

    return response.json()
  }

  // Get session trace
  async getSessionTrace(sessionId: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/debug/trace/session/${sessionId}`)

    if (!response.ok) {
      throw new Error(`Failed to get session trace: ${response.statusText}`)
    }

    return response.json()
  }
}

// Default client instance
export const adkClient = new ADKClient()

// Utility functions
export function createMessage(text: string, role: 'user' | 'model' = 'user'): ADKMessage {
  return {
    parts: [{ text }],
    role
  }
}

export function extractTextFromEvent(event: ADKEvent): string {
  if (!event.content || event.content.length === 0) return ''
  
  return event.content
    .flatMap(content => content.parts || [])
    .map(part => part.text || '')
    .join('')
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
}

export function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
}
