import { useState, useEffect, useCallback, useRef } from 'react'
import { agentApiPost } from '@/utils/api'

// Define types based on the actual backend API structure
export interface VideoGenerationRequest {
  topic: string
  duration?: number
  visual_style?: string
  target_audience?: string
  emotion_tag?: string
  session_id?: string
}

export interface GenerationStatus {
  status: string
  progress_percent: number
  current_stage?: string
  eta_seconds?: number | null
  message: string
  stage_progress?: number
  error?: string
  final_report?: any
  metadata?: any
  timestamp?: string
}

export interface BackendResponse {
  status: string
  session_id: string
  message: string
  websocket_url: string
}

interface UseVideoGenerationOptions {
  onStatusUpdate?: (status: GenerationStatus) => void
  onComplete?: (finalReport: any) => void
  onError?: (error: string) => void
}

interface UseVideoGenerationReturn {
  // State
  isGenerating: boolean
  status: GenerationStatus | null
  error: string | null
  runId: string | null

  // Computed values
  progress: number
  currentStep: string | null
  estimatedTimeRemaining: number | null
  isComplete: boolean
  isFailed: boolean

  // Actions
  generateVideo: (request: VideoGenerationRequest) => Promise<void>
  cancelGeneration: () => void
  retryGeneration: () => void
  clearError: () => void
  reset: () => void
}

export function useEnhancedVideoGeneration(options: UseVideoGenerationOptions = {}): UseVideoGenerationReturn {
  const {
    onStatusUpdate,
    onComplete,
    onError
  } = options

  // State
  const [isGenerating, setIsGenerating] = useState(false)
  const [status, setStatus] = useState<GenerationStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [runId, setRunId] = useState<string | null>(null)
  const [lastRequest, setLastRequest] = useState<VideoGenerationRequest | null>(null)

  // Refs for cleanup
  const websocketRef = useRef<WebSocket | null>(null)

  // Computed values
  const progress = status?.progress_percent || 0
  const currentStep = status?.current_stage || null
  const estimatedTimeRemaining = status?.eta_seconds || null
  const isComplete = status?.status === 'completed' || status?.status === 'success'
  const isFailed = status?.status === 'failed' || status?.status === 'error'

  // Cleanup function
  const cleanup = useCallback(() => {
    if (websocketRef.current) {
      websocketRef.current.close()
      websocketRef.current = null
    }
  }, [])

  // WebSocket connection for real-time progress updates
  const startWebSocketConnection = useCallback((sessionId: string) => {
    try {
      const backendUrl = process.env.NEXT_PUBLIC_AGENT_BACKEND_URL || 'http://127.0.0.1:8000'
      const wsUrl = backendUrl.replace('http://', 'ws://').replace('https://', 'wss://') + `/ws/progress/${sessionId}`
      const ws = new WebSocket(wsUrl)
      websocketRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected for session:', sessionId)
        // Request current status
        ws.send(JSON.stringify({ type: 'get_status' }))
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.type === 'progress_update' || data.type === 'status_update') {
            const newStatus: GenerationStatus = {
              status: data.status || 'running',
              progress_percent: data.progress_percent || 0,
              current_stage: data.current_stage,
              eta_seconds: data.eta_seconds,
              message: data.message || 'Processing...',
              stage_progress: data.stage_progress || 0,
              metadata: data.metadata,
              timestamp: data.timestamp
            }

            setStatus(newStatus)

            // Call status update callback
            if (onStatusUpdate) {
              onStatusUpdate(newStatus)
            }

            // Check for completion
            if (data.status === 'completed' || data.status === 'success') {
              setIsGenerating(false)
              cleanup()
              if (onComplete && data.final_report) {
                onComplete(data.final_report)
              }
            } else if (data.status === 'error' || data.status === 'failed') {
              setIsGenerating(false)
              const errorMsg = data.error || data.message || 'Generation failed'
              setError(errorMsg)
              cleanup()
              if (onError) {
                onError(errorMsg)
              }
            }
          }
        } catch (parseError) {
          console.error('Failed to parse WebSocket message:', parseError)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setError('WebSocket connection error')
        if (onError) {
          onError('WebSocket connection error')
        }
      }

      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        websocketRef.current = null

        // If not a clean close and still generating, try to reconnect
        if (event.code !== 1000 && isGenerating) {
          setTimeout(() => {
            if (isGenerating && !websocketRef.current) {
              console.log('Attempting WebSocket reconnection...')
              startWebSocketConnection(sessionId)
            }
          }, 3000)
        }
      }

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
      setError('Failed to establish real-time connection')
      if (onError) {
        onError('Failed to establish real-time connection')
      }
    }
  }, [isGenerating, onStatusUpdate, onComplete, onError, cleanup])

  // Generate video function
  const generateVideo = useCallback(async (request: VideoGenerationRequest) => {
    try {
      setIsGenerating(true)
      setError(null)
      setStatus(null)
      setRunId(null)
      setLastRequest(request)
      cleanup()

      // Call the backend API directly
      const response: BackendResponse = await agentApiPost('/generate-video', {
        topic: request.topic,
        duration: request.duration || 2,
        visual_style: request.visual_style || 'cinematic',
        target_audience: request.target_audience || 'general',
        emotion_tag: request.emotion_tag || 'inspiring',
        session_id: request.session_id
      })

      const sessionId = response.session_id
      setRunId(sessionId)
      setStatus({
        status: 'running',
        progress_percent: 0,
        message: response.message,
        current_stage: 'research'
      })

      // Start WebSocket connection for progress updates
      startWebSocketConnection(sessionId)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start video generation'
      setError(errorMessage)
      setIsGenerating(false)
      cleanup()
      if (onError) {
        onError(errorMessage)
      }
    }
  }, [cleanup, onError, startWebSocketConnection])

  // Cancel generation
  const cancelGeneration = useCallback(() => {
    setIsGenerating(false)
    cleanup()
    setStatus(null)
    setRunId(null)
  }, [cleanup])

  // Retry generation
  const retryGeneration = useCallback(() => {
    if (lastRequest) {
      generateVideo(lastRequest)
    }
  }, [lastRequest, generateVideo])

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Reset all state
  const reset = useCallback(() => {
    setIsGenerating(false)
    setStatus(null)
    setError(null)
    setRunId(null)
    setLastRequest(null)
    cleanup()
  }, [cleanup])

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])



  return {
    // State
    isGenerating,
    status,
    error,
    runId,

    // Computed values
    progress,
    currentStep,
    estimatedTimeRemaining,
    isComplete,
    isFailed,

    // Actions
    generateVideo,
    cancelGeneration,
    retryGeneration,
    clearError,
    reset
  }
}