import React, { useState } from 'react'
import { useEnhancedVideoGeneration, VideoGenerationRequest } from '../hooks/useEnhancedVideoGeneration'

export const VideoGenerationExample: React.FC = () => {
  const [topic, setTopic] = useState('')
  
  const {
    isGenerating,
    status,
    error,
    progress,
    currentStep,
    estimatedTimeRemaining,
    isComplete,
    isFailed,
    generateVideo,
    cancelGeneration,
    retryGeneration,
    clearError,
    reset
  } = useEnhancedVideoGeneration({
    onStatusUpdate: (status) => {
      console.log('Status update:', status)
    },
    onComplete: (finalReport) => {
      console.log('Generation complete:', finalReport)
    },
    onError: (error) => {
      console.error('Generation error:', error)
    }
  })

  const handleGenerate = async () => {
    if (!topic.trim()) return
    
    const request: VideoGenerationRequest = {
      topic: topic.trim(),
      duration: 60,
      visual_style: 'cinematic',
      target_audience: 'general',
      emotion_tag: 'inspiring'
    }
    
    await generateVideo(request)
  }

  const formatTime = (seconds: number | null) => {
    if (!seconds) return 'Unknown'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Video Generation Demo</h1>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Video Topic
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter your video topic..."
            className="w-full p-3 border border-gray-300 rounded-lg"
            disabled={isGenerating}
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
          >
            {isGenerating ? 'Generating...' : 'Generate Video'}
          </button>
          
          {isGenerating && (
            <button
              onClick={cancelGeneration}
              className="px-4 py-2 bg-red-500 text-white rounded-lg"
            >
              Cancel
            </button>
          )}
          
          {isFailed && (
            <button
              onClick={retryGeneration}
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg"
            >
              Retry
            </button>
          )}
          
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg"
          >
            Reset
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <div className="flex justify-between items-center">
              <span>{error}</span>
              <button
                onClick={clearError}
                className="text-red-500 hover:text-red-700"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {status && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">Status: {status.status}</span>
                <span className="text-sm text-gray-600">
                  {progress.toFixed(1)}%
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                {/* Dynamic width based on video generation progress */}
                {/* eslint-disable-next-line react/forbid-dom-props */}
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              
              {currentStep && (
                <div className="text-sm text-gray-600">
                  Current Step: {currentStep}
                </div>
              )}
              
              {status.message && (
                <div className="text-sm text-gray-700">
                  {status.message}
                </div>
              )}
              
              {estimatedTimeRemaining && (
                <div className="text-sm text-gray-600">
                  ETA: {formatTime(estimatedTimeRemaining)}
                </div>
              )}
            </div>
          </div>
        )}

        {isComplete && status?.final_report && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-medium text-green-800 mb-2">
              ✅ Video Generation Complete!
            </h3>
            <pre className="text-sm text-green-700 overflow-auto">
              {JSON.stringify(status.final_report, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}

export default VideoGenerationExample