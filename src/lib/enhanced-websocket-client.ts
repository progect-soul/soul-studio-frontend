/**
 * Enhanced WebSocket-like Client for ADK Streaming
 * 
 * Provides WebSocket-like functionality using SSE + HTTP:
 * - Bidirectional communication simulation
 * - Real-time streaming with control capabilities
 * - Quality monitoring and health tracking
 * - Automatic reconnection with exponential backoff
 */

export interface StreamingConfig {
  enable_quality_monitoring?: boolean
  enable_multimodal?: boolean
  enable_interruption?: boolean
  buffer_size?: number
  max_reconnect_attempts?: number
  reconnect_delay_ms?: number
}

export interface StreamingEvent {
  type: string
  data?: any
  timestamp: number
  stream_metadata?: {
    connection_id: string
    event_sequence: number
    stream_duration: number
    quality_score: number
    buffer_health: number
  }
  // ADK event fields
  content?: any
  author?: string
  actions?: any
  usageMetadata?: any
  partial?: boolean
  finishReason?: string
}

export interface QualityMetrics {
  connection_health: 'excellent' | 'good' | 'fair' | 'poor'
  latency_ms: number
  throughput_events_per_sec: number
  error_rate: number
  buffer_utilization: number
}

export interface ConnectionState {
  status: 'connecting' | 'connected' | 'disconnected' | 'error'
  session_id?: string
  connection_time?: number
  last_event_time?: number
  reconnect_attempts: number
  quality_metrics?: QualityMetrics
}

export class EnhancedWebSocketClient {
  private baseUrl: string
  private eventSource: EventSource | null = null
  private connectionState: ConnectionState = {
    status: 'disconnected',
    reconnect_attempts: 0
  }
  private config: StreamingConfig = {}
  private eventListeners: Map<string, ((event: StreamingEvent) => void)[]> = new Map()
  private reconnectTimer: NodeJS.Timeout | null = null

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl
  }

  /**
   * Connect to enhanced streaming with WebSocket-like interface
   */
  async connect(params: {
    app_name: string
    user_id: string
    session_id: string
    new_message: any
    state_delta?: any
    stream_config?: StreamingConfig
  }): Promise<void> {
    this.config = { 
      max_reconnect_attempts: 5,
      reconnect_delay_ms: 1000,
      ...params.stream_config 
    }

    this.connectionState = {
      status: 'connecting',
      session_id: params.session_id,
      reconnect_attempts: 0
    }

    this.emit('connection_state', { state: this.connectionState })

    try {
      // Start enhanced streaming
      const response = await fetch(`${this.baseUrl}/api/adk/enhanced_stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      })

      if (!response.ok) {
        throw new Error(`Streaming failed: ${response.status} ${response.statusText}`)
      }

      if (!response.body) {
        throw new Error('No response body for streaming')
      }

      // Process the stream
      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      this.connectionState.status = 'connected'
      this.connectionState.connection_time = Date.now()
      this.emit('connection_state', { state: this.connectionState })

      this.processStream(reader, decoder)

    } catch (error) {
      this.connectionState.status = 'error'
      this.emit('connection_state', { state: this.connectionState })
      this.emit('error', { error })
      
      // Attempt reconnection
      this.scheduleReconnect(params)
    }
  }

  /**
   * Process the streaming response
   */
  private async processStream(reader: ReadableStreamDefaultReader<Uint8Array>, decoder: TextDecoder): Promise<void> {
    try {
      while (true) {
        const { done, value } = await reader.read()
        
        if (done) {
          this.connectionState.status = 'disconnected'
          this.emit('connection_state', { state: this.connectionState })
          break
        }

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event: StreamingEvent = JSON.parse(line.slice(6))
              
              this.connectionState.last_event_time = Date.now()
              
              // Update quality metrics if available
              if (event.type === 'quality_update' && event.data) {
                this.connectionState.quality_metrics = event.data
              }

              this.emit(event.type || 'message', event)
              this.emit('*', event) // Wildcard listener
              
            } catch (e) {
              console.warn('Failed to parse streaming event:', e)
            }
          }
        }
      }
    } catch (error) {
      this.connectionState.status = 'error'
      this.emit('connection_state', { state: this.connectionState })
      this.emit('error', { error })
    }
  }

  /**
   * Send control action (WebSocket-like send)
   */
  async send(action: string, data?: any): Promise<any> {
    if (!this.connectionState.session_id) {
      throw new Error('Not connected')
    }

    const response = await fetch(`${this.baseUrl}/api/adk/websocket`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        app_name: 'soul_studio_app',
        user_id: 'current_user',
        session_id: this.connectionState.session_id,
        action,
        data
      })
    })

    if (!response.ok) {
      throw new Error(`Action failed: ${response.status}`)
    }

    return response.json()
  }

  /**
   * Interrupt the current streaming
   */
  async interrupt(reason?: string): Promise<any> {
    return this.send('interrupt', { reason })
  }

  /**
   * Pause streaming
   */
  async pause(): Promise<any> {
    return this.send('pause')
  }

  /**
   * Resume streaming
   */
  async resume(): Promise<any> {
    return this.send('resume')
  }

  /**
   * Get quality metrics
   */
  async getQualityMetrics(): Promise<QualityMetrics> {
    const result = await this.send('quality_check')
    return result.quality_metrics
  }

  /**
   * Add event listener (WebSocket-like addEventListener)
   */
  on(eventType: string, listener: (event: StreamingEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, [])
    }
    this.eventListeners.get(eventType)!.push(listener)
  }

  /**
   * Remove event listener
   */
  off(eventType: string, listener: (event: StreamingEvent) => void): void {
    const listeners = this.eventListeners.get(eventType)
    if (listeners) {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  /**
   * Emit event to listeners
   */
  private emit(eventType: string, event: any): void {
    const listeners = this.eventListeners.get(eventType) || []
    listeners.forEach(listener => {
      try {
        listener(event)
      } catch (error) {
        console.error('Event listener error:', error)
      }
    })
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnect(params: any): void {
    if (this.connectionState.reconnect_attempts >= (this.config.max_reconnect_attempts || 5)) {
      this.emit('max_reconnects_exceeded', { attempts: this.connectionState.reconnect_attempts })
      return
    }

    const delay = (this.config.reconnect_delay_ms || 1000) * Math.pow(2, this.connectionState.reconnect_attempts)
    this.connectionState.reconnect_attempts++

    this.emit('reconnecting', { 
      attempt: this.connectionState.reconnect_attempts,
      delay_ms: delay 
    })

    this.reconnectTimer = setTimeout(() => {
      this.connect(params)
    }, delay)
  }

  /**
   * Get current connection state
   */
  getConnectionState(): ConnectionState {
    return { ...this.connectionState }
  }

  /**
   * Close connection
   */
  close(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    this.connectionState.status = 'disconnected'
    this.emit('connection_state', { state: this.connectionState })
  }
}
