"use client"

import React, { memo } from "react"
import { VideoGenerationForm } from "./VideoGenerationForm"
import { GenerationProgress } from "./GenerationProgress"
import { VideoResult } from "./VideoResult"
import { ErrorDisplay } from "./ErrorDisplay"
import { QualityPanel } from "./QualityPanel"
import { useVideoGeneration } from "./useVideoGeneration"

export const VideoGenerationInterface = memo(() => {
  const {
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
  } = useVideoGeneration()

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Generation Form */}
      {!isGenerating && !finalVideo && (
        <VideoGenerationForm
          prompt={prompt}
          style={style}
          category={category}
          contentType={contentType}
          subtype={subtype}
          onPromptChange={setPrompt}
          onStyleChange={setStyle}
          onCategoryChange={setCategory}
          onContentTypeChange={setContentType}
          onSubtypeChange={setSubtype}
          onSubmit={handleSubmit}
          isGenerating={isGenerating}
        />
      )}

      {/* Error Display */}
      <ErrorDisplay error={error} onRetry={handleRetry} />

      {/* Quality Monitoring Panel */}
      <QualityPanel metrics={qualityMetrics} />

      {/* Generation Progress */}
      {isGenerating && <GenerationProgress status={status} />}

      {/* Final Video Result */}
      {finalVideo && (
        <VideoResult finalVideo={finalVideo} onGenerateAnother={handleGenerateAnother} />
      )}
    </div>
  )
})

VideoGenerationInterface.displayName = "VideoGenerationInterface"

export default VideoGenerationInterface
