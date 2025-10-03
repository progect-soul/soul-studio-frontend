"use client"

import { useState, useEffect, useCallback, useRef } from "react"

interface VideoGenerationRequest {
  prompt: string
  style?: string
  category?: string
  content_type?: string
  subtype?: string
}

interface ProgressStep {
  id: string
  name: string
  description: string
  status: "pending" | "in_progress" | "completed" | "failed"
  progress_percent: number
  start_time?: number
  end_time?: number
  error_message?: string
  sub_steps?: ProgressStep[]
}

interface DetailedProgress {
  steps: ProgressStep[]
  overall: {
    total_steps: number
    completed_steps: number
    failed_steps: number
    in_progress_steps: number
    overall_progress_percent: number
    estimated_remaining_seconds: number
    status: string
  }
  last_updated: number
}

interface GenerationStatus {
  status: string
  final_report?: any
  error?: string
  progress?: number
  message?: string
  detailed_progress?: DetailedProgress
  current_step?: {
    id: string
    name: string
    description: string
    progress_percent: number
  }
  estimated_completion?: {
    overall_progress_percent: number
    estimated_remaining_seconds: number
    completed_steps: number
    total_steps: number
  }
  recent_updates?: Array<{
    author: string
    message: string
    timestamp?: string
  }>
  // Enhanced ADK additions (session state surface)
  state?: Record<string, any>
  quality_metrics?: {
    sfx_quality_score?: number
    narration_quality_score?: number
    timeline_quality_score?: number
    overall_quality_score?: number
    quality_history?: Array<{
      timestamp: string
      component: string
      score: number
      level: string
      passes_gate: boolean
    }>
  } | null
}

export function useVideoGeneration() {
  // Form state
  const [prompt, setPrompt] = useState("")
  const [style, setStyle] = useState("educational")
  const [category, setCategory] = useState("")
  const [contentType, setContentType] = useState("")
  const [subtype, setSubtype] = useState("")

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false)
  const [runId, setRunId] = useState<string | null>(null)
  const [adkApp, setAdkApp] = useState<string | null>(null)
  const [adkUser, setAdkUser] = useState<string | null>(null)
  const [status, setStatus] = useState<GenerationStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [finalVideo, setFinalVideo] = useState<any>(null)
  const [qualityMetrics, setQualityMetrics] = useState<GenerationStatus['quality_metrics']>(null)

  // Use ref to store interval ID for cleanup
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Polling for status updates with proper cleanup (ADK session-aware)
  const pollStatus = useCallback(async (runId: string) => {
    try {
      const query = adkApp && adkUser ? `?app=${encodeURIComponent(adkApp)}&user=${encodeURIComponent(adkUser)}` : ''
      const response = await fetch(`/api/generation-status/${runId}${query}`)
      if (!response.ok) {
        throw new Error(`Status check failed: ${response.status}`)
      }

      const statusData: GenerationStatus = await response.json()
      setStatus(statusData)

      // Update quality metrics if present
      if (statusData.quality_metrics) {
        setQualityMetrics(statusData.quality_metrics)
      } else if (statusData.state) {
        const s = statusData.state as Record<string, any>
        const qm = {
          sfx_quality_score: s.sfx_quality_score,
          narration_quality_score: s.narration_quality_score,
          timeline_quality_score: s.timeline_quality_score,
          overall_quality_score: (() => {
            const vals = [s.sfx_quality_score, s.narration_quality_score, s.timeline_quality_score].filter((v: any) => typeof v === 'number')
            return vals.length ? (vals.reduce((a: number, b: number) => a + b, 0) / vals.length) : undefined
          })(),
          quality_history: [
            ...(Array.isArray(s.sfx_quality_history) ? s.sfx_quality_history : []),
            ...(Array.isArray(s.narration_quality_history) ? s.narration_quality_history : []),
            ...(Array.isArray(s.timeline_quality_history) ? s.timeline_quality_history : []),
          ]
        }
        setQualityMetrics(qm)
      }

      // Check if generation is complete
      if (statusData.status === "completed") {
        setIsGenerating(false)
        setFinalVideo(statusData.final_report)
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
          pollIntervalRef.current = null
        }
      } else if (statusData.status === "failed") {
        setIsGenerating(false)
        setError(statusData.error || "Video generation failed")
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
          pollIntervalRef.current = null
        }
      }

      return statusData.status
    } catch (err) {
      console.error("Status polling error:", err)
      setError(err instanceof Error ? err.message : "Failed to check status")
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
      return "error"
    }
  }, [adkApp, adkUser])

  // Start status polling when generation begins
  useEffect(() => {
    if (!runId || !isGenerating) return

    // Clear any existing interval
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current)
    }

    pollIntervalRef.current = setInterval(async () => {
      const currentStatus = await pollStatus(runId)
      if (currentStatus === "completed" || currentStatus === "failed" || currentStatus === "error") {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
          pollIntervalRef.current = null
        }
      }
    }, 2000) // Poll every 2 seconds

    // Cleanup function
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
    }
  }, [runId, isGenerating, pollStatus])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
    }
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!prompt.trim()) {
      setError("Please enter a video prompt")
      return
    }

    setIsGenerating(true)
    setError(null)
    setStatus(null)
    setFinalVideo(null)

    try {
      const request: VideoGenerationRequest = {
        prompt: prompt.trim(),
        style,
        category: category || undefined,
        content_type: contentType || undefined,
        subtype: subtype || undefined
      }

      const response = await fetch("/api/generate-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Request failed: ${response.status}`)
      }

      const respJson = await response.json()
      const { run_id, message, app_name, user_id, session_state, quality_metrics } = respJson
      setRunId(run_id)
      setAdkApp(app_name || null)
      setAdkUser(user_id || null)
      if (quality_metrics) {
        setQualityMetrics(quality_metrics)
      } else if (session_state) {
        const s = session_state as Record<string, any>
        setQualityMetrics({
          sfx_quality_score: s.sfx_quality_score,
          narration_quality_score: s.narration_quality_score,
          timeline_quality_score: s.timeline_quality_score,
          overall_quality_score: undefined,
          quality_history: [
            ...(Array.isArray(s.sfx_quality_history) ? s.sfx_quality_history : []),
            ...(Array.isArray(s.narration_quality_history) ? s.narration_quality_history : []),
            ...(Array.isArray(s.timeline_quality_history) ? s.timeline_quality_history : []),
          ]
        })
      }
      setStatus({
        status: "queued",
        message: message || "Video generation started"
      })

    } catch (err) {
      setIsGenerating(false)
      setError(err instanceof Error ? err.message : "Failed to start video generation")
    }
  }, [prompt, style, category, contentType, subtype])

  const handleRetry = useCallback(() => {
    setError(null)
    setStatus(null)
    setFinalVideo(null)
    handleSubmit(new Event("submit") as any)
  }, [handleSubmit])

  const handleGenerateAnother = useCallback(() => {
    setFinalVideo(null)
    setStatus(null)
    setRunId(null)
    setPrompt("")
    setError(null)
    setIsGenerating(false)
    
    // Clear any existing intervals
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current)
      pollIntervalRef.current = null
    }
  }, [])

  return {
    // Form state
    prompt,
    style,
    category,
    contentType,
    subtype,
    setPrompt,
    setStyle,
    setCategory,
    setContentType,
    setSubtype,
    
    // Generation state
    isGenerating,
    status,
    error,
    finalVideo,
    qualityMetrics,

    // Actions
    handleSubmit,
    handleRetry,
    handleGenerateAnother
  }
}
