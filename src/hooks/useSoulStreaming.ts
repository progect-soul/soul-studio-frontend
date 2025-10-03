'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { EnhancedWebSocketClient, StreamingEvent, ConnectionState } from '@/lib/enhanced-websocket-client'

interface SoulStreamingEvent {
  id: string
  agent: string
  content: string
  timestamp: number
  type: 'streaming' | 'complete' | 'state_update' | 'system' | 'sync_validation' | 'quality_check'
  metadata?: {
    duration?: number
    quality_score?: number
    sync_status?: string
    token_count?: number
  }
}

interface SoulStreamingState {
  isStreaming: boolean
  isConnected: boolean
  events: SoulStreamingEvent[]
  currentAgent: string
  syncStatus: 'perfect' | 'good' | 'warning' | 'error'
  qualityScore: number
  error: string | null
  sessionId: string | null
}

export function useSoulStreaming() {
  const [client] = useState(() => new EnhancedWebSocketClient())
  const [state, setState] = useState<SoulStreamingState>({
    isStreaming: false,
    isConnected: false,
    events: [],
    currentAgent: '',
    syncStatus: 'perfect',
    qualityScore: 100,
    error: null,
    sessionId: null
  })
  
  const eventCountRef = useRef(0)
  
  // Define handleMessage outside useEffect so it can be used in startStreaming
  const handleMessage = useCallback((event: StreamingEvent | any) => {
    eventCountRef.current += 1
    
    const soulEvent: SoulStreamingEvent = {
      id: event.id || `soul-event-${eventCountRef.current}`,
      agent: event.agent || 'unknown',
      content: event.content || 'Processing...',
      timestamp: event.timestamp || Date.now(),
      type: event.type || 'streaming',
      metadata: event.metadata
    }
    
    setState(prev => {
      const newEvents = [...prev.events, soulEvent]
      
      // Update current agent
      const currentAgent = soulEvent.agent
      
      // Update sync status
      let syncStatus = prev.syncStatus
      if (soulEvent.type === 'sync_validation') {
        const syncStatusValue = soulEvent.metadata?.sync_status
        if (syncStatusValue === 'perfect') syncStatus = 'perfect'
        else if (syncStatusValue === 'good') syncStatus = 'good'
        else if (syncStatusValue === 'warning') syncStatus = 'warning'
        else syncStatus = 'error'
      }
      
      // Update quality score
      let qualityScore = prev.qualityScore
      if (soulEvent.type === 'quality_check') {
        qualityScore = soulEvent.metadata?.quality_score || 100
      }
      
      return {
        ...prev,
        events: newEvents,
        currentAgent,
        syncStatus,
        qualityScore,
        error: null
      }
    })
  }, [])
  
  // Initialize client event handlers
  useEffect(() => {
    const handleConnected = () => {
      setState(prev => ({ ...prev, isConnected: true, error: null }))
    }
    
    const handleDisconnected = () => {
      setState(prev => ({ ...prev, isConnected: false, isStreaming: false }))
    }
    
    const handleError = (error: any) => {
      setState(prev => ({ 
        ...prev, 
        error: error.message || 'Connection error',
        isStreaming: false 
      }))
    }
    
    client.on('connected', handleConnected)
    client.on('disconnected', handleDisconnected)
    client.on('error', handleError)
    client.on('message', handleMessage)
    
    return () => {
      client.off('connected', handleConnected)
      client.off('disconnected', handleDisconnected)
      client.off('error', handleError)
      client.off('message', handleMessage)
    }
  }, [client])
  
  const startStreaming = useCallback(async (prompt: string, options?: {
    duration?: string
    resolution?: string
    mode?: 'video' | 'image-to-video'
  }) => {
    if (state.isStreaming) return
    
    setState(prev => ({ 
      ...prev, 
      isStreaming: true, 
      events: [],
      error: null,
      sessionId: `soul-session-${Date.now()}`
    }))
    
    try {
      // Use Server-Sent Events for streaming
      const streamUrl = `/api/adk/stream?session_id=${state.sessionId}&prompt=${encodeURIComponent(prompt)}&duration=${options?.duration || '30s'}&resolution=${options?.resolution || '1080p'}&mode=${options?.mode || 'video'}`
      
      // Create EventSource for SSE
      const eventSource = new EventSource(streamUrl)
      
      eventSource.onopen = () => {
        console.log('SSE connection opened successfully')
        setState(prev => ({ ...prev, error: null }))
      }
      
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          handleMessage(data)
        } catch (error) {
          console.error('Failed to parse SSE message:', error)
        }
      }
      
      eventSource.onerror = (error) => {
        console.error('SSE connection error:', error)
        console.error('EventSource readyState:', eventSource.readyState)
        console.error('EventSource URL:', streamUrl)
        
        // Check if it's a network error or server error
        if (eventSource.readyState === EventSource.CLOSED) {
          console.error('SSE connection was closed by server')
        } else if (eventSource.readyState === EventSource.CONNECTING) {
          console.error('SSE connection is still connecting...')
        }
        
        setState(prev => ({ 
          ...prev, 
          error: 'Streaming connection failed. Please check if the server is running.',
          isStreaming: false 
        }))
        eventSource.close()
      }
      
      // Store eventSource for cleanup
      ;(client as any).eventSource = eventSource
      
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to start streaming',
        isStreaming: false 
      }))
    }
  }, [client, state.isStreaming, state.sessionId, handleMessage])
  
  const pauseStreaming = useCallback(() => {
    if (!state.isStreaming) return
    
    client.send('pause_generation', { session_id: state.sessionId })
  }, [client, state.isStreaming, state.sessionId])
  
  const resumeStreaming = useCallback(() => {
    if (!state.isStreaming) return
    
    client.send('resume_generation', { session_id: state.sessionId })
  }, [client, state.isStreaming, state.sessionId])
  
  const stopStreaming = useCallback(() => {
    if (!state.isStreaming) return
    
    // Close EventSource if it exists
    const eventSource = (client as any).eventSource
    if (eventSource) {
      eventSource.close()
      ;(client as any).eventSource = null
    }
    
    setState(prev => ({ 
      ...prev, 
      isStreaming: false,
      currentAgent: '',
      sessionId: null
    }))
  }, [client, state.isStreaming])
  
  const retryStreaming = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      events: [],
      error: null,
      syncStatus: 'perfect',
      qualityScore: 100
    }))
  }, [])
  
  const clearEvents = useCallback(() => {
    setState(prev => ({ ...prev, events: [] }))
  }, [])
  
  return {
    ...state,
    startStreaming,
    pauseStreaming,
    resumeStreaming,
    stopStreaming,
    retryStreaming,
    clearEvents
  }
}
