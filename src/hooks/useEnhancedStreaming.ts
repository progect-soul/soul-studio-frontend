/**
 * Enhanced Streaming Hook for React Components
 * 
 * Provides easy integration of enhanced ADK streaming with:
 * - Automatic connection management
 * - Quality monitoring
 * - Multi-modal content handling
 * - Error handling and recovery
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { ADKLiveStreamingClient, ADKLiveEvent, ConnectionHealth } from '@/lib/enhanced-streaming-client'
import { getConnectionPool } from '@/lib/connection-pool'

export interface UseEnhancedStreamingOptions {
  sessionId: string
  userId: string
  appName?: string
  onEvent?: (event: ADKLiveEvent) => void
  onQualityUpdate?: (qualityInfo: any) => void
  onError?: (error: Error) => void
  autoConnect?: boolean
  enableQualityMonitoring?: boolean
}

export interface UseEnhancedStreamingReturn {
  // State
  isConnected: boolean
  isStreaming: boolean
  events: ADKLiveEvent[]
  latestEvent: ADKLiveEvent | null
  error: Error | null
  connectionHealth: ConnectionHealth | null
  
  // Actions
  startStreaming: (message: any, stateDelta?: Record<string, any>) => Promise<void>
  stopStreaming: () => void
  sendMessage: (message: any) => boolean
  clearEvents: () => void
  clearError: () => void
  
  // Quality metrics
  qualityMetrics: any | null
}

export function useEnhancedStreaming(
  options: UseEnhancedStreamingOptions
): UseEnhancedStreamingReturn {
  const {
    sessionId,
    userId,
    appName = 'soul_studio_app',
    onEvent,
    onQualityUpdate,
    onError,
    autoConnect = false,
    enableQualityMonitoring = true
  } = options
  
  // State
  const [isConnected, setIsConnected] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [events, setEvents] = useState<ADKLiveEvent[]>([])
  const [latestEvent, setLatestEvent] = useState<ADKLiveEvent | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [connectionHealth, setConnectionHealth] = useState<ConnectionHealth | null>(null)
  const [qualityMetrics, setQualityMetrics] = useState<any | null>(null)
  
  // Refs
  const clientRef = useRef<ADKLiveStreamingClient | null>(null)
  const streamReaderRef = useRef<ReadableStreamDefaultReader | null>(null)
  const healthCheckTimerRef = useRef<NodeJS.Timeout | null>(null)
  
  // Get or create client from connection pool
  const getClient = useCallback(async () => {
    if (!clientRef.current) {
      const pool = getConnectionPool()
      clientRef.current = await pool.getConnection(sessionId)
    }
    return clientRef.current
  }, [sessionId])
  
  // Start streaming
  const startStreaming = useCallback(async (
    message: any,
    stateDelta?: Record<string, any>
  ) => {
    try {
      setError(null)
      setIsStreaming(true)
      
      const client = await getClient()
      
      const request = {
        app_name: appName,
        user_id: userId,
        session_id: sessionId,
        new_message: message,
        streaming: true,
        state_delta: {
          ...stateDelta,
          streaming_config: {
            enable_quality_monitoring: enableQualityMonitoring,
            enable_multimodal: true,
            ...stateDelta?.streaming_config
          }
        }
      }
      
      const stream = await client.initializeLiveStreaming(request)
      const reader = stream.getReader()
      streamReaderRef.current = reader
      setIsConnected(true)
      
      // Start health monitoring
      startHealthMonitoring(client)
      
      // Read stream
      try {
        while (true) {
          const { done, value } = await reader.read()
          
          if (done) {
            console.log('Stream ended')
            setIsStreaming(false)
            break
          }
          
          // Update events
          setEvents(prev => [...prev, value])
          setLatestEvent(value)
          
          // Handle quality updates
          if (value.quality_info && enableQualityMonitoring) {
            setQualityMetrics(value.quality_info)
            if (onQualityUpdate) {
              onQualityUpdate(value.quality_info)
            }
          }
          
          // Call event callback
          if (onEvent) {
            onEvent(value)
          }
          
          // Check for completion or errors
          if (value.type === 'generation_complete' || value.type === 'stream_completed') {
            setIsStreaming(false)
            break
          }
          
          if (value.type === 'error' || value.type === 'generation_failed') {
            const err = new Error(value.metadata?.error || 'Generation failed')
            setError(err)
            if (onError) {
              onError(err)
            }
            setIsStreaming(false)
            break
          }
        }
      } catch (streamError) {
        console.error('Stream reading error:', streamError)
        const err = streamError instanceof Error ? streamError : new Error('Stream error')
        setError(err)
        if (onError) {
          onError(err)
        }
      } finally {
        reader.releaseLock()
        streamReaderRef.current = null
        stopHealthMonitoring()
      }
      
    } catch (err) {
      console.error('Failed to start streaming:', err)
      const error = err instanceof Error ? err : new Error('Failed to start streaming')
      setError(error)
      setIsStreaming(false)
      if (onError) {
        onError(error)
      }
    }
  }, [sessionId, userId, appName, enableQualityMonitoring, onEvent, onQualityUpdate, onError, getClient])
  
  // Stop streaming
  const stopStreaming = useCallback(() => {
    if (streamReaderRef.current) {
      streamReaderRef.current.cancel()
      streamReaderRef.current = null
    }
    
    if (clientRef.current) {
      clientRef.current.closeConnections()
    }
    
    stopHealthMonitoring()
    setIsStreaming(false)
    setIsConnected(false)
  }, [])
  
  // Send message through active connection
  const sendMessage = useCallback((message: any): boolean => {
    if (clientRef.current) {
      return clientRef.current.sendMessage(message)
    }
    return false
  }, [])
  
  // Clear events
  const clearEvents = useCallback(() => {
    setEvents([])
    setLatestEvent(null)
  }, [])
  
  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])
  
  // Health monitoring
  const startHealthMonitoring = useCallback((client: ADKLiveStreamingClient) => {
    stopHealthMonitoring()
    
    healthCheckTimerRef.current = setInterval(() => {
      const health = client.getConnectionHealth()
      setConnectionHealth(health)
      
      if (!health.isHealthy) {
        console.warn('Connection health degraded:', health)
      }
    }, 5000)
  }, [])
  
  const stopHealthMonitoring = useCallback(() => {
    if (healthCheckTimerRef.current) {
      clearInterval(healthCheckTimerRef.current)
      healthCheckTimerRef.current = null
    }
  }, [])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStreaming()
      
      // Release connection back to pool
      if (clientRef.current) {
        const pool = getConnectionPool()
        pool.releaseConnection(sessionId, false)
        clientRef.current = null
      }
    }
  }, [sessionId, stopStreaming])
  
  // Auto-connect if enabled
  useEffect(() => {
    if (autoConnect && !isConnected && !isStreaming) {
      // Auto-connect logic can be added here if needed
    }
  }, [autoConnect, isConnected, isStreaming])
  
  return {
    // State
    isConnected,
    isStreaming,
    events,
    latestEvent,
    error,
    connectionHealth,
    
    // Actions
    startStreaming,
    stopStreaming,
    sendMessage,
    clearEvents,
    clearError,
    
    // Quality metrics
    qualityMetrics
  }
}

