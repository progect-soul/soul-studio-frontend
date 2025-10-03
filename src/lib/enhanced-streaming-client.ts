/**
 * Enhanced ADK Streaming Client with Live API support
 * 
 * Based on ADK samples patterns from:
 * - https://github.com/google/adk-samples (Realtime Conversational Agent)
 * 
 * Features:
 * - Dual-mode streaming (WebSocket + SSE fallback)
 * - Automatic reconnection with exponential backoff
 * - Connection health monitoring
 * - Multi-modal content support
 */

export interface ADKLiveRequest {
  app_name: string
  user_id: string
  session_id: string
  new_message: any
  streaming: boolean
  state_delta?: Record<string, any>
}

export interface ADKLiveEvent {
  type: string
  content?: any
  content_type?: string
  mime_type?: string
  timestamp: number
  sequence?: number
  metadata?: Record<string, any>
  soul_studio_metadata?: {
    quality_score?: number
    estimated_completion?: number
    buffer_health?: number
    event_sequence?: number
    stream_duration?: number
  }
  quality_info?: {
    score: number
    level: string
    passes_gate: boolean
    threshold: number
    component: string
  }
  client_metadata?: {
    connection_type: 'websocket' | 'sse' | 'polling'
    reconnect_count: number
  }
}

export interface ConnectionHealth {
  isHealthy: boolean
  connectionType: 'websocket' | 'sse' | 'polling' | 'none'
  lastMessageTime: number
  reconnectAttempts: number
  errorCount: number
}

export interface StreamingConfig {
  maxReconnectAttempts?: number
  reconnectDelay?: number
  heartbeatInterval?: number
  connectionTimeout?: number
  preferredMode?: 'websocket' | 'sse'
}

export class ADKLiveStreamingClient {
  private baseUrl: string
  private liveConnection: WebSocket | null = null
  private sseConnection: EventSource | null = null
  private reconnectAttempts = 0
  private config: Required<StreamingConfig>
  private connectionHealth: ConnectionHealth
  private heartbeatTimer: NodeJS.Timeout | null = null
  
  constructor(baseUrl: string = '/api/adk', config: StreamingConfig = {}) {
    this.baseUrl = baseUrl
    this.config = {
      maxReconnectAttempts: config.maxReconnectAttempts ?? 5,
      reconnectDelay: config.reconnectDelay ?? 1000,
      heartbeatInterval: config.heartbeatInterval ?? 30000,
      connectionTimeout: config.connectionTimeout ?? 60000,
      preferredMode: config.preferredMode ?? 'websocket'
    }
    
    this.connectionHealth = {
      isHealthy: false,
      connectionType: 'none',
      lastMessageTime: 0,
      reconnectAttempts: 0,
      errorCount: 0
    }
  }
  
  /**
   * Initialize live streaming with automatic fallback
   */
  async initializeLiveStreaming(request: ADKLiveRequest): Promise<ReadableStream<ADKLiveEvent>> {
    return new ReadableStream({
      start: async (controller) => {
        try {
          if (this.config.preferredMode === 'websocket') {
            // Primary: WebSocket for bidirectional communication
            await this.setupWebSocketConnection(controller, request)
          } else {
            // Primary: SSE for unidirectional streaming
            await this.setupSSEConnection(controller, request)
          }
        } catch (error) {
          console.warn(`${this.config.preferredMode} failed, trying fallback:`, error)
          
          try {
            // Fallback to alternate mode
            if (this.config.preferredMode === 'websocket') {
              await this.setupSSEConnection(controller, request)
            } else {
              await this.setupWebSocketConnection(controller, request)
            }
          } catch (fallbackError) {
            console.error('All streaming modes failed:', fallbackError)
            controller.error(new Error('Failed to establish streaming connection'))
          }
        }
      },
      
      cancel: () => {
        this.closeConnections()
      }
    })
  }
  
  /**
   * Setup WebSocket connection with reconnection logic
   */
  private async setupWebSocketConnection(
    controller: ReadableStreamDefaultController<ADKLiveEvent>, 
    request: ADKLiveRequest
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const wsUrl = `${this.baseUrl.replace('http://', 'ws://').replace('https://', 'wss://')}/live_stream`
      
      try {
        this.liveConnection = new WebSocket(wsUrl)
        this.connectionHealth.connectionType = 'websocket'
        
        // Connection timeout
        const timeoutId = setTimeout(() => {
          if (this.liveConnection?.readyState !== WebSocket.OPEN) {
            this.liveConnection?.close()
            reject(new Error('WebSocket connection timeout'))
          }
        }, this.config.connectionTimeout)
        
        this.liveConnection.onopen = () => {
          clearTimeout(timeoutId)
          console.log('ADK Live WebSocket connected')
          this.liveConnection?.send(JSON.stringify(request))
          this.reconnectAttempts = 0
          this.connectionHealth.isHealthy = true
          this.connectionHealth.reconnectAttempts = 0
          this.startHeartbeat()
          resolve()
        }
        
        this.liveConnection.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            const enhancedEvent = this.enhanceEvent(data)
            controller.enqueue(enhancedEvent)
            
            this.connectionHealth.lastMessageTime = Date.now()
            this.connectionHealth.isHealthy = true
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error)
            this.connectionHealth.errorCount++
          }
        }
        
        this.liveConnection.onerror = (error) => {
          console.error('WebSocket error:', error)
          this.connectionHealth.errorCount++
          this.connectionHealth.isHealthy = false
        }
        
        this.liveConnection.onclose = (event) => {
          clearTimeout(timeoutId)
          this.stopHeartbeat()
          console.log(`WebSocket closed: code=${event.code}, reason=${event.reason}`)
          
          // Attempt reconnection if not a clean close
          if (event.code !== 1000 && this.reconnectAttempts < this.config.maxReconnectAttempts) {
            this.reconnectAttempts++
            this.connectionHealth.reconnectAttempts = this.reconnectAttempts
            
            const delay = this.calculateBackoffDelay(this.reconnectAttempts)
            console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`)
            
            controller.enqueue({
              type: 'connection_reconnecting',
              timestamp: Date.now(),
              metadata: {
                attempt: this.reconnectAttempts,
                max_attempts: this.config.maxReconnectAttempts,
                delay
              }
            })
            
            setTimeout(() => {
              this.setupWebSocketConnection(controller, request).catch(() => {
                // Fallback to SSE if WebSocket keeps failing
                if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
                  console.log('Max WebSocket reconnect attempts reached, falling back to SSE')
                  this.setupSSEConnection(controller, request)
                }
              })
            }, delay)
          } else if (event.code !== 1000) {
            console.error('Max reconnection attempts reached')
            controller.error(new Error('Connection lost and max reconnection attempts reached'))
          }
        }
      } catch (error) {
        reject(error)
      }
    })
  }
  
  /**
   * Setup SSE connection with reconnection logic
   */
  private async setupSSEConnection(
    controller: ReadableStreamDefaultController<ADKLiveEvent>, 
    request: ADKLiveRequest
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // First, make a POST request to start the streaming
        fetch(`${this.baseUrl}/run_sse`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'text/event-stream'
          },
          body: JSON.stringify(request)
        }).then(response => {
          if (!response.ok) {
            throw new Error(`SSE request failed: ${response.statusText}`)
          }
          
          if (!response.body) {
            throw new Error('No response body for SSE')
          }
          
          this.connectionHealth.connectionType = 'sse'
          this.connectionHealth.isHealthy = true
          console.log('ADK SSE connection established')
          resolve()
          
          // Read the stream
          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          
          const readStream = async () => {
            try {
              while (true) {
                const { done, value } = await reader.read()
                
                if (done) {
                  console.log('SSE stream ended')
                  controller.close()
                  break
                }
                
                const chunk = decoder.decode(value, { stream: true })
                const lines = chunk.split('\n')
                
                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    try {
                      const eventData = JSON.parse(line.slice(6))
                      const enhancedEvent = this.enhanceEvent(eventData)
                      controller.enqueue(enhancedEvent)
                      
                      this.connectionHealth.lastMessageTime = Date.now()
                    } catch (e) {
                      console.warn('Failed to parse SSE event:', line, e)
                    }
                  }
                }
              }
            } catch (error) {
              console.error('SSE stream error:', error)
              this.connectionHealth.errorCount++
              
              // Attempt reconnection
              if (this.reconnectAttempts < this.config.maxReconnectAttempts) {
                this.reconnectAttempts++
                const delay = this.calculateBackoffDelay(this.reconnectAttempts)
                
                setTimeout(() => {
                  this.setupSSEConnection(controller, request)
                }, delay)
              } else {
                controller.error(error)
              }
            }
          }
          
          readStream()
          
        }).catch(error => {
          reject(error)
        })
        
      } catch (error) {
        reject(error)
      }
    })
  }
  
  /**
   * Enhance event with client-side metadata
   */
  private enhanceEvent(event: any): ADKLiveEvent {
    return {
      ...event,
      timestamp: event.timestamp || Date.now(),
      client_metadata: {
        connection_type: this.connectionHealth.connectionType,
        reconnect_count: this.reconnectAttempts
      }
    }
  }
  
  /**
   * Calculate exponential backoff delay
   */
  private calculateBackoffDelay(attempt: number): number {
    const baseDelay = this.config.reconnectDelay
    const maxDelay = 30000 // Max 30 seconds
    const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay)
    
    // Add jitter to prevent thundering herd
    return delay + Math.random() * 1000
  }
  
  /**
   * Start heartbeat monitoring
   */
  private startHeartbeat() {
    this.stopHeartbeat()
    
    this.heartbeatTimer = setInterval(() => {
      if (this.liveConnection?.readyState === WebSocket.OPEN) {
        this.liveConnection.send(JSON.stringify({ type: 'heartbeat' }))
      }
      
      // Check for stale connection
      const timeSinceLastMessage = Date.now() - this.connectionHealth.lastMessageTime
      if (timeSinceLastMessage > this.config.heartbeatInterval * 2) {
        console.warn('Connection appears stale, may need reconnection')
        this.connectionHealth.isHealthy = false
      }
    }, this.config.heartbeatInterval)
  }
  
  /**
   * Stop heartbeat monitoring
   */
  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }
  
  /**
   * Close all active connections
   */
  closeConnections() {
    this.stopHeartbeat()
    
    if (this.liveConnection) {
      this.liveConnection.close(1000, 'Client closing connection')
      this.liveConnection = null
    }
    
    if (this.sseConnection) {
      this.sseConnection.close()
      this.sseConnection = null
    }
    
    this.connectionHealth.isHealthy = false
    this.connectionHealth.connectionType = 'none'
  }
  
  /**
   * Get current connection health status
   */
  getConnectionHealth(): ConnectionHealth {
    return { ...this.connectionHealth }
  }
  
  /**
   * Send a message through the active connection
   */
  sendMessage(message: any): boolean {
    if (this.liveConnection?.readyState === WebSocket.OPEN) {
      this.liveConnection.send(JSON.stringify(message))
      return true
    }
    
    console.warn('Cannot send message: No active WebSocket connection')
    return false
  }
}

