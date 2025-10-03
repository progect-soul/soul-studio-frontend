'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Activity, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Zap,
  Volume2,
  Video,
  Image as ImageIcon,
  Music
} from 'lucide-react'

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

interface SoulStreamingDisplayProps {
  isStreaming: boolean
  events: SoulStreamingEvent[]
  onStart: () => void
  onPause: () => void
  onStop: () => void
  onRetry: () => void
  className?: string
}

export function SoulStreamingDisplay({
  isStreaming,
  events,
  onStart,
  onPause,
  onStop,
  onRetry,
  className = ""
}: SoulStreamingDisplayProps) {
  const [isPaused, setIsPaused] = useState(false)
  const [currentAgent, setCurrentAgent] = useState<string>('')
  const [syncStatus, setSyncStatus] = useState<'perfect' | 'good' | 'warning' | 'error'>('perfect')
  const [qualityScore, setQualityScore] = useState<number>(100)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
  
  useEffect(() => {
    scrollToBottom()
  }, [events])
  
  useEffect(() => {
    const latestEvent = events[events.length - 1]
    if (latestEvent) {
      setCurrentAgent(latestEvent.agent)
      
      if (latestEvent.type === 'sync_validation') {
        const syncStatus = latestEvent.metadata?.sync_status
        if (syncStatus === 'perfect') setSyncStatus('perfect')
        else if (syncStatus === 'good') setSyncStatus('good')
        else if (syncStatus === 'warning') setSyncStatus('warning')
        else setSyncStatus('error')
      }
      
      if (latestEvent.type === 'quality_check') {
        setQualityScore(latestEvent.metadata?.quality_score || 100)
      }
    }
  }, [events])
  
  const handlePause = () => {
    setIsPaused(!isPaused)
    if (isPaused) {
      onStart()
    } else {
      onPause()
    }
  }
  
  const getAgentIcon = (agent: string) => {
    if (agent.includes('research')) return <Activity className="w-4 h-4" />
    if (agent.includes('story')) return <Video className="w-4 h-4" />
    if (agent.includes('media')) return <ImageIcon className="w-4 h-4" />
    if (agent.includes('audio')) return <Volume2 className="w-4 h-4" />
    if (agent.includes('sfx')) return <Music className="w-4 h-4" />
    if (agent.includes('sync')) return <Zap className="w-4 h-4" />
    if (agent.includes('render')) return <Video className="w-4 h-4" />
    return <Activity className="w-4 h-4" />
  }
  
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'complete': return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'error': return <AlertCircle className="w-4 h-4 text-red-400" />
      case 'sync_validation': return <Zap className="w-4 h-4 text-blue-400" />
      case 'quality_check': return <Activity className="w-4 h-4 text-purple-400" />
      default: return <Clock className="w-4 h-4 text-gray-400" />
    }
  }
  
  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'perfect': return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'good': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'warning': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'error': return 'bg-red-500/20 text-red-400 border-red-500/30'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }
  
  return (
    <Card className={`bg-[#1a1a1a] border-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#2a2a2a]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Soul Studio Live</h3>
              <p className="text-sm text-[#888888]">Real-time video generation</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Sync Status */}
            <Badge className={`${getSyncStatusColor(syncStatus)} border`}>
              <Zap className="w-3 h-3 mr-1" />
              Sync: {syncStatus}
            </Badge>
            
            {/* Quality Score */}
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              <Activity className="w-3 h-3 mr-1" />
              Quality: {qualityScore}%
            </Badge>
          </div>
        </div>
      </div>
      
      {/* Current Agent Status */}
      {isStreaming && currentAgent && (
        <div className="px-6 py-3 bg-[#252525] border-b border-[#2a2a2a]">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center">
              {getAgentIcon(currentAgent)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white capitalize">
                {currentAgent.replace(/_/g, ' ')} Agent
              </p>
              <p className="text-xs text-[#888888]">Processing your request...</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          </div>
        </div>
      )}
      
      {/* Event Stream */}
      <div className="px-6 py-4 max-h-96 overflow-y-auto">
        <div className="space-y-3">
          {events.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#2a2a2a] flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-[#666666]" />
              </div>
              <p className="text-[#888888] text-sm">Ready to generate your video</p>
              <p className="text-[#666666] text-xs mt-1">Start streaming to see real-time progress</p>
            </div>
          ) : (
            events.map((event, index) => (
              <div key={event.id} className="flex items-start gap-3 p-3 rounded-lg bg-[#252525] hover:bg-[#2a2a2a] transition-colors">
                <div className="w-6 h-6 rounded-full bg-[#333333] flex items-center justify-center flex-shrink-0 mt-0.5">
                  {getEventIcon(event.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-white capitalize">
                      {event.agent.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-[#666666]">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                    {event.metadata?.token_count && (
                      <Badge variant="outline" className="text-xs">
                        {event.metadata.token_count} tokens
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-[#cccccc] leading-relaxed">
                    {event.content}
                  </p>
                  {event.metadata?.duration && (
                    <div className="flex items-center gap-4 mt-2 text-xs text-[#888888]">
                      <span>Duration: {event.metadata.duration}s</span>
                      {event.metadata.quality_score && (
                        <span>Quality: {event.metadata.quality_score}%</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      {/* Controls */}
      <div className="px-6 py-4 border-t border-[#2a2a2a] bg-[#252525]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              onClick={isStreaming ? handlePause : onStart}
              size="sm"
              className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-4"
            >
              {isStreaming ? (
                isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isStreaming ? (isPaused ? 'Resume' : 'Pause') : 'Start Streaming'}
            </Button>
            
            {isStreaming && (
              <Button
                onClick={onStop}
                size="sm"
                variant="outline"
                className="rounded-full border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                <Square className="w-4 h-4 mr-2" />
                Stop
              </Button>
            )}
          </div>
          
          <Button
            onClick={onRetry}
            size="sm"
            variant="ghost"
            className="text-[#888888] hover:text-white"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    </Card>
  )
}
