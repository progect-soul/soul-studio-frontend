/**
 * Enhanced ADK Client with Quality Monitoring Integration
 * Integrates with the enhanced quality improvements framework
 */

// Base configuration
const ADK_BASE_URL = process.env.NEXT_PUBLIC_ADK_BASE_URL || 'http://127.0.0.1:8001'

// Enhanced type definitions for quality monitoring
export interface QualityAssessment {
  score: number
  level: 'PROFESSIONAL' | 'BROADCAST' | 'NEEDS_IMPROVEMENT' | 'POOR'
  passes_gate: boolean
  feedback: string[]
  technical_issues: string[]
  actionable_improvements: string[]
  component: string
}

export interface QualityMetrics {
  sfx_quality_score?: number
  narration_quality_score?: number
  timeline_quality_score?: number
  overall_quality_score?: number
  quality_history: Array<{
    timestamp: string
    component: string
    score: number
    level: string
    passes_gate: boolean
  }>
  quality_stats: {
    [component: string]: {
      total_validations: number
      passed_validations: number
      average_score: number
      best_score: number
      worst_score: number
    }
  }
}

export interface EnhancedADKMessage {
  parts: Array<{ text: string }>
  role: 'user' | 'model'
}

export interface EnhancedADKRunRequest {
  app_name: string
  user_id: string
  session_id: string
  new_message: EnhancedADKMessage
  streaming?: boolean
  state_delta?: Record<string, any>
  quality_config?: {
    sfx_minimum_score?: number
    narration_minimum_score?: number
    timeline_minimum_score?: number
    max_retries?: number
    enable_professional_prompts?: boolean
  }
}

export interface EnhancedADKEvent {
  content?: EnhancedADKMessage[]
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
    quality_assessment?: QualityAssessment
    escalate?: boolean
  }
  id?: string
  timestamp?: number
  quality_event?: {
    component: string
    assessment: QualityAssessment
    retry_count: number
    max_retries: number
    action_taken: 'continue' | 'retry' | 'escalate' | 'stop'
  }
}

export interface EnhancedADKSession {
  id: string
  userId: string
  appName: string
  state: Record<string, any>
  lastUpdateTime: number
  events: EnhancedADKEvent[]
  quality_metrics?: QualityMetrics
}

// Enhanced ADK Client with quality monitoring
export class EnhancedADKClient {
  private baseUrl: string

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || ADK_BASE_URL
  }

  // Create a new session with quality configuration
  async createSession(
    appName: string, 
    userId: string, 
    initialState?: Record<string, any>,
    qualityConfig?: Record<string, any>
  ): Promise<EnhancedADKSession> {
    try {
      console.log(`Creating enhanced session for app: ${appName}, user: ${userId}`)
      
      const requestBody = { 
        state: {
          ...initialState,
          // Add quality configuration to session state
          quality_config: {
            sfx_minimum_score: 0.8,
            narration_minimum_score: 0.85,
            timeline_minimum_score: 0.85,
            max_retries: 2,
            enable_professional_prompts: true,
            enable_quality_monitoring: true,
            ...qualityConfig
          }
        }
      }
      
      console.log('Enhanced session request body:', requestBody)
      
      const response = await fetch(`${this.baseUrl}/apps/${appName}/users/${userId}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to create enhanced session: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const result = await response.json()
      console.log('Enhanced session created:', result)
      return result
    } catch (error) {
      console.error('Error creating enhanced session:', error)
      throw error
    }
  }

  // Get existing session with quality metrics
  async getSession(appName: string, userId: string, sessionId: string): Promise<EnhancedADKSession> {
    const response = await fetch(`${this.baseUrl}/apps/${appName}/users/${userId}/sessions/${sessionId}`)

    if (!response.ok) {
      throw new Error(`Failed to get enhanced session: ${response.statusText}`)
    }

    const session = await response.json()
    
    // Extract quality metrics from session state
    if (session.state) {
      session.quality_metrics = this.extractQualityMetrics(session.state)
    }

    return session
  }

  // Run agent with enhanced quality monitoring
  async runAgent(request: EnhancedADKRunRequest): Promise<EnhancedADKEvent[]> {
    try {
      console.log('Running enhanced agent with request:', request)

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

      // Build state_delta with quality config if needed
      if (request.state_delta || request.quality_config) {
        requestBody.state_delta = {
          ...(request.state_delta || {}),
          // Add quality configuration to state delta
          ...(request.quality_config && {
            quality_config: request.quality_config
          })
        }
      }

      console.log('Enhanced agent run request body:', requestBody)

      const response = await fetch(`${this.baseUrl}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Enhanced agent run failed: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const events = await response.json()
      console.log('Enhanced agent run result:', events)

      // Process events to extract quality information
      return this.processEventsForQuality(events)
    } catch (error) {
      console.error('Error running enhanced agent:', error)
      throw error
    }
  }

  // Run agent with streaming and quality monitoring
  async runAgentStreaming(request: EnhancedADKRunRequest): Promise<ReadableStream<EnhancedADKEvent>> {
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

    // Build state_delta with quality config if needed
    if (request.state_delta || request.quality_config) {
      requestBody.state_delta = {
        ...(request.state_delta || {}),
        ...(request.quality_config && {
          quality_config: request.quality_config
        })
      }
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
      throw new Error(`Enhanced streaming agent run failed: ${response.statusText}`)
    }

    if (!response.body) {
      throw new Error('No response body for enhanced streaming')
    }

    // Transform SSE stream to Enhanced ADKEvent stream
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    const processEventForQuality = this.processEventForQuality.bind(this)

    return new ReadableStream<EnhancedADKEvent>({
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
                  const enhancedEvent = processEventForQuality(eventData)
                  controller.enqueue(enhancedEvent)
                } catch (e) {
                  console.warn('Failed to parse enhanced SSE event:', line)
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

  // Extract quality metrics from session state
  private extractQualityMetrics(state: Record<string, any>): QualityMetrics {
    const metrics: QualityMetrics = {
      quality_history: [],
      quality_stats: {}
    }

    // Extract component quality scores
    if (state.sfx_quality_score) metrics.sfx_quality_score = state.sfx_quality_score
    if (state.narration_quality_score) metrics.narration_quality_score = state.narration_quality_score
    if (state.timeline_quality_score) metrics.timeline_quality_score = state.timeline_quality_score

    // Calculate overall quality score
    const scores = [
      metrics.sfx_quality_score,
      metrics.narration_quality_score,
      metrics.timeline_quality_score
    ].filter(score => score !== undefined) as number[]

    if (scores.length > 0) {
      metrics.overall_quality_score = scores.reduce((sum, score) => sum + score, 0) / scores.length
    }

    // Extract quality history
    if (state.sfx_quality_history) metrics.quality_history.push(...state.sfx_quality_history)
    if (state.narration_quality_history) metrics.quality_history.push(...state.narration_quality_history)
    if (state.timeline_quality_history) metrics.quality_history.push(...state.timeline_quality_history)

    // Extract quality statistics
    if (state.sfx_quality_stats) metrics.quality_stats.sfx = state.sfx_quality_stats
    if (state.narration_quality_stats) metrics.quality_stats.narration = state.narration_quality_stats
    if (state.timeline_quality_stats) metrics.quality_stats.timeline = state.timeline_quality_stats

    return metrics
  }

  // Process events to extract quality information
  private processEventsForQuality(events: any[]): EnhancedADKEvent[] {
    return events.map(event => this.processEventForQuality(event))
  }

  // Process individual event for quality information
  private processEventForQuality(event: any): EnhancedADKEvent {
    const enhancedEvent: EnhancedADKEvent = { ...event }

    // Check if event contains quality assessment
    if (event.actions?.state_delta) {
      const stateDelta = event.actions.state_delta
      
      // Look for quality validation results
      for (const [key, value] of Object.entries(stateDelta)) {
        if (key.includes('quality_score') && typeof value === 'number') {
          const component = key.split('_')[0] // Extract component name
          
          if (!enhancedEvent.quality_event) {
            enhancedEvent.quality_event = {
              component,
              assessment: {
                score: value,
                level: this.getQualityLevel(value),
                passes_gate: this.passesQualityGate(component, value),
                feedback: [],
                technical_issues: [],
                actionable_improvements: [],
                component
              },
              retry_count: stateDelta[`${component}_retry_count`] || 0,
              max_retries: stateDelta[`${component}_max_retries`] || 2,
              action_taken: this.determineQualityAction(component, value, stateDelta)
            }
          }
        }
      }
    }

    return enhancedEvent
  }

  // Determine quality level based on score
  private getQualityLevel(score: number): QualityAssessment['level'] {
    if (score >= 0.9) return 'BROADCAST'
    if (score >= 0.8) return 'PROFESSIONAL'
    if (score >= 0.6) return 'NEEDS_IMPROVEMENT'
    return 'POOR'
  }

  // Check if score passes quality gate
  private passesQualityGate(component: string, score: number): boolean {
    const thresholds = {
      sfx: 0.8,
      narration: 0.85,
      timeline: 0.85
    }
    return score >= (thresholds[component as keyof typeof thresholds] || 0.8)
  }

  // Determine quality action based on score and state
  private determineQualityAction(component: string, score: number, stateDelta: any): 'continue' | 'retry' | 'escalate' | 'stop' {
    const retryCount = stateDelta[`${component}_retry_count`] || 0
    const maxRetries = stateDelta[`${component}_max_retries`] || 2
    
    if (!this.passesQualityGate(component, score)) {
      if (retryCount >= maxRetries) {
        return score < 0.4 ? 'stop' : 'escalate'
      }
      return 'retry'
    }
    
    return 'continue'
  }

  // List available apps (enhanced agents)
  async listApps(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/list-apps`)

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to list enhanced apps: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const result = await response.json()
      console.log('Available enhanced apps:', result)
      return result
    } catch (error) {
      console.error('Error listing enhanced apps:', error)
      throw error
    }
  }
}

// Default enhanced client instance
export const enhancedADKClient = new EnhancedADKClient()

// Utility functions for enhanced ADK
export function createEnhancedMessage(text: string, role: 'user' | 'model' = 'user'): EnhancedADKMessage {
  return {
    parts: [{ text }],
    role
  }
}

export function extractTextFromEnhancedEvent(event: EnhancedADKEvent): string {
  if (!event.content || event.content.length === 0) return ''
  
  return event.content
    .flatMap(content => content.parts || [])
    .map(part => part.text || '')
    .join('')
}

export function extractQualityFromEvent(event: EnhancedADKEvent): QualityAssessment | null {
  return event.quality_event?.assessment || null
}

export function generateEnhancedSessionId(): string {
  return `enhanced_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function generateEnhancedUserId(): string {
  return `enhanced_user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}
