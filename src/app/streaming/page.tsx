'use client'

/**
 * Enhanced Streaming Interface
 * 
 * Real-time streaming interface with:
 * - WebSocket-like bidirectional communication
 * - Live agent activity monitoring
 * - Quality metrics and health tracking
 * - Interactive controls (pause/resume/interrupt)
 * - Multi-modal content display
 */

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { EnhancedWebSocketClient, StreamingEvent, ConnectionState, QualityMetrics } from '@/lib/enhanced-websocket-client'

interface AgentActivity {
  name: string
  status: 'idle' | 'active' | 'complete' | 'error'
  lastMessage?: string
  tokenCount?: number
  timestamp?: number
}

interface StreamingMessage {
  id: string
  agent: string
  content: string
  timestamp: number
  type: 'streaming' | 'complete' | 'state_update' | 'system'
  metadata?: any
}

export default function StreamingPage() {
  // Connection state
  const [client] = useState(() => new EnhancedWebSocketClient())
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    status: 'disconnected',
    reconnect_attempts: 0
  })
  const [qualityMetrics, setQualityMetrics] = useState<QualityMetrics | null>(null)

  // Streaming state
  const [messages, setMessages] = useState<StreamingMessage[]>([])
  const [agents, setAgents] = useState<Map<string, AgentActivity>>(new Map())
  const [isStreaming, setIsStreaming] = useState(false)
  const [sessionId, setSessionId] = useState<string>('')

  // UI state
  const [userInput, setUserInput] = useState('Create a short video about AI innovation')
  const [showQualityMetrics, setShowQualityMetrics] = useState(true)
  const [autoScroll, setAutoScroll] = useState(true)

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const eventCountRef = useRef(0)

  // Auto-scroll to bottom
  useEffect(() => {
    if (autoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, autoScroll])

  // Setup event listeners
  useEffect(() => {
    // Connection state changes
    client.on('connection_state', (event) => {
      setConnectionState(event.state)
    })

    // Quality updates
    client.on('quality_update', (event) => {
      setQualityMetrics(event.data)
    })

    // Stream completion
    client.on('stream_complete', (event) => {
      setIsStreaming(false)
      addSystemMessage('Stream completed', event.data)
    })

    // All streaming events
    client.on('*', handleStreamingEvent)

    // Error handling
    client.on('error', (event) => {
      addSystemMessage('Error occurred', event.error)
    })

    // Reconnection events
    client.on('reconnecting', (event) => {
      addSystemMessage(`Reconnecting... (attempt ${event.attempt})`, event)
    })

    return () => {
      client.close()
    }
  }, [client])

  const handleStreamingEvent = useCallback((event: StreamingEvent) => {
    eventCountRef.current++

    // Skip system events
    if (['connection', 'quality_update', 'stream_complete'].includes(event.type)) {
      return
    }

    // Update agent activity
    if (event.author) {
      setAgents(prev => {
        const updated = new Map(prev)
        const agent = updated.get(event.author!) || {
          name: event.author!,
          status: 'idle',
          tokenCount: 0
        }

        agent.status = event.partial ? 'active' : 'complete'
        agent.lastMessage = event.content?.parts?.[0]?.text || ''
        agent.tokenCount = (agent.tokenCount || 0) + (event.usageMetadata?.totalTokenCount || 0)
        agent.timestamp = Date.now()

        updated.set(event.author!, agent)
        return updated
      })
    }

    // Add message
    if (event.content?.parts?.[0]?.text) {
      const message: StreamingMessage = {
        id: event.id || `msg-${eventCountRef.current}`,
        agent: event.author || 'system',
        content: event.content.parts[0].text,
        timestamp: event.timestamp || Date.now(),
        type: getMessageType(event),
        metadata: event.stream_metadata
      }

      setMessages(prev => [...prev, message])
    }

    // Handle state updates
    if (event.actions?.stateDelta && Object.keys(event.actions.stateDelta).length > 0) {
      const stateKeys = Object.keys(event.actions.stateDelta)
      addSystemMessage(`State updated: ${stateKeys.join(', ')}`, event.actions.stateDelta)
    }
  }, [])

  const getMessageType = (event: StreamingEvent): StreamingMessage['type'] => {
    if (event.partial) return 'streaming'
    if (event.finishReason) return 'complete'
    if (event.actions?.stateDelta && Object.keys(event.actions.stateDelta).length > 0) return 'state_update'
    return 'system'
  }

  const addSystemMessage = (content: string, data?: any) => {
    const message: StreamingMessage = {
      id: `system-${Date.now()}`,
      agent: 'system',
      content,
      timestamp: Date.now(),
      type: 'system',
      metadata: data
    }
    setMessages(prev => [...prev, message])
  }

  const startStreaming = async () => {
    if (isStreaming) return

    try {
      setIsStreaming(true)
      setMessages([])
      setAgents(new Map())
      
      // Use consistent user ID for both session creation and streaming
      const userId = `user-${Date.now()}`
      
      // Create session first
      const sessionResponse = await fetch('/api/adk/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app_name: 'soul_studio_app',
          user_id: userId,
          initial_state: { ui_mode: true }
        })
      })

      if (!sessionResponse.ok) {
        throw new Error('Failed to create session')
      }

      const session = await sessionResponse.json()
      const actualSessionId = session.id || session.session_id
      setSessionId(actualSessionId)

      addSystemMessage(`Session created: ${actualSessionId}`)
      addSystemMessage(`User ID: ${userId}`)

      // Start enhanced streaming with the SAME user ID
      await client.connect({
        app_name: 'soul_studio_app',
        user_id: userId,  // Use the same user ID!
        session_id: actualSessionId,
        new_message: {
          role: 'user',
          parts: [{ text: userInput }]
        },
        stream_config: {
          enable_quality_monitoring: true,
          enable_multimodal: true,
          enable_interruption: true
        }
      })

    } catch (error) {
      setIsStreaming(false)
      addSystemMessage(`Failed to start streaming: ${error}`)
    }
  }

  const stopStreaming = async () => {
    try {
      await client.interrupt('user_requested')
      client.close()
      setIsStreaming(false)
      addSystemMessage('Streaming stopped by user')
    } catch (error) {
      addSystemMessage(`Failed to stop streaming: ${error}`)
    }
  }

  const pauseStreaming = async () => {
    try {
      await client.pause()
      addSystemMessage('Streaming paused')
    } catch (error) {
      addSystemMessage(`Failed to pause: ${error}`)
    }
  }

  const resumeStreaming = async () => {
    try {
      await client.resume()
      addSystemMessage('Streaming resumed')
    } catch (error) {
      addSystemMessage(`Failed to resume: ${error}`)
    }
  }

  const getConnectionStatusColor = () => {
    switch (connectionState.status) {
      case 'connected': return 'text-green-500'
      case 'connecting': return 'text-yellow-500'
      case 'disconnected': return 'text-gray-500'
      case 'error': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getQualityColor = (health: string) => {
    switch (health) {
      case 'excellent': return 'text-green-500'
      case 'good': return 'text-blue-500'
      case 'fair': return 'text-yellow-500'
      case 'poor': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">
              🚀 Enhanced Streaming Interface
            </h1>
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${getConnectionStatusColor()}`}>
                <div className="w-3 h-3 rounded-full bg-current"></div>
                <span className="font-medium capitalize">{connectionState.status}</span>
              </div>
              {sessionId && (
                <span className="text-sm text-gray-500">
                  Session: {sessionId.slice(-8)}
                </span>
              )}
            </div>
          </div>

          {/* Input and Controls */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message to Stream
              </label>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={isStreaming}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Enter your message to start streaming..."
              />
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={startStreaming}
                disabled={isStreaming || !userInput.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isStreaming ? 'Streaming...' : 'Start Streaming'}
              </button>

              {isStreaming && (
                <>
                  <button
                    onClick={pauseStreaming}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                  >
                    Pause
                  </button>
                  <button
                    onClick={resumeStreaming}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Resume
                  </button>
                  <button
                    onClick={stopStreaming}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Stop
                  </button>
                </>
              )}

              <div className="flex items-center space-x-4 ml-auto">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={showQualityMetrics}
                    onChange={(e) => setShowQualityMetrics(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">Show Quality Metrics</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={autoScroll}
                    onChange={(e) => setAutoScroll(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">Auto Scroll</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Agent Activity Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                🤖 Agent Activity
              </h3>
              <div className="space-y-3">
                {Array.from(agents.values()).map((agent) => (
                  <div
                    key={agent.name}
                    className="p-3 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm text-gray-900">
                        {agent.name.replace('_', ' ')}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          agent.status === 'active'
                            ? 'bg-blue-100 text-blue-800'
                            : agent.status === 'complete'
                            ? 'bg-green-100 text-green-800'
                            : agent.status === 'error'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {agent.status}
                      </span>
                    </div>
                    {agent.lastMessage && (
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                        {agent.lastMessage}
                      </p>
                    )}
                    {agent.tokenCount && (
                      <p className="text-xs text-gray-500">
                        🪙 {agent.tokenCount} tokens
                      </p>
                    )}
                  </div>
                ))}
                {agents.size === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No active agents
                  </p>
                )}
              </div>
            </div>

            {/* Quality Metrics Panel */}
            {showQualityMetrics && qualityMetrics && (
              <div className="bg-white rounded-lg shadow-sm p-4 mt-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  📊 Quality Metrics
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Connection</span>
                    <span className={`text-sm font-medium ${getQualityColor(qualityMetrics.connection_health)}`}>
                      {qualityMetrics.connection_health}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Latency</span>
                    <span className="text-sm font-medium">
                      {Math.round(qualityMetrics.latency_ms)}ms
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Throughput</span>
                    <span className="text-sm font-medium">
                      {qualityMetrics.throughput_events_per_sec.toFixed(1)} evt/s
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Error Rate</span>
                    <span className="text-sm font-medium">
                      {(qualityMetrics.error_rate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Buffer</span>
                    <span className="text-sm font-medium">
                      {(qualityMetrics.buffer_utilization * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Messages Panel */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    💬 Streaming Messages
                  </h3>
                  <span className="text-sm text-gray-500">
                    {messages.length} messages
                  </span>
                </div>
              </div>
              
              <div className="h-96 overflow-y-auto p-4 space-y-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-3 rounded-lg ${
                      message.type === 'system'
                        ? 'bg-gray-100 border-l-4 border-gray-400'
                        : message.type === 'streaming'
                        ? 'bg-blue-50 border-l-4 border-blue-400'
                        : message.type === 'complete'
                        ? 'bg-green-50 border-l-4 border-green-400'
                        : 'bg-yellow-50 border-l-4 border-yellow-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">
                        {message.agent === 'system' ? '🔧 System' : `🤖 ${message.agent.replace('_', ' ')}`}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          message.type === 'streaming'
                            ? 'bg-blue-100 text-blue-800'
                            : message.type === 'complete'
                            ? 'bg-green-100 text-green-800'
                            : message.type === 'state_update'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {message.type}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {message.content}
                    </p>
                    {message.metadata && (
                      <div className="mt-2 text-xs text-gray-500">
                        Quality: {message.metadata.quality_score?.toFixed(2)} | 
                        Buffer: {(message.metadata.buffer_health * 100)?.toFixed(1)}% |
                        Seq: {message.metadata.event_sequence}
                      </div>
                    )}
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No messages yet. Start streaming to see real-time updates!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
