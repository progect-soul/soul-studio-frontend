"use client";

import { useState, useCallback, useEffect } from "react";
import { agentApiPost, agentApiSse, VideoResponse, GenerationStatus } from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Folder, 
  Image as ImageIcon, 
  Check, 
  X, 
  Video as VideoIcon,
  Grid3x3,
  Menu,
  Plus,
  Loader2,
  Download,
  ExternalLink,
  Zap,
  Activity,
  Clock
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { EnhancedStatusDisplay } from "@/components/ui/EnhancedStatusDisplay";
import { SoulStreamingDisplay } from "@/components/ui/SoulStreamingDisplay";
import { useSoulStreaming } from "@/hooks/useSoulStreaming";
import Link from "next/link";
import styles from "./page.module.css";

// Define state types
interface GenerationState {
  isGenerating: boolean;
  error: string | null;
  generationComplete: boolean;
  completedVideoId: string | null;
  status: string;
  finalReport: Record<string, any> | null;
  videoUrl: string | null;
}

export default function GettingStartedPage() {
  const [prompt, setPrompt] = useState("");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedMode, setSelectedMode] = useState<"video" | "image-to-video">("video");
  const [resolution, setResolution] = useState("1080P");
  const [duration, setDuration] = useState("5s");
  const [useStreaming, setUseStreaming] = useState(true); // New: Enable streaming mode
  
  const [generationState, setGenerationState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    generationComplete: false,
    completedVideoId: null,
    status: "idle",
    finalReport: null,
    videoUrl: null,
  });

  // Soul Studio streaming hook
  const {
    isStreaming,
    isConnected,
    events,
    currentAgent,
    syncStatus,
    qualityScore,
    error: streamingError,
    startStreaming,
    pauseStreaming,
    resumeStreaming,
    stopStreaming,
    retryStreaming
  } = useSoulStreaming();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startGeneration = useCallback(async () => {
    if ((generationState.isGenerating || isStreaming) && !prompt.trim()) return;

    // Use streaming mode if enabled
    if (useStreaming) {
      try {
        await startStreaming(prompt, {
          duration,
          resolution,
          mode: selectedMode
        });
        
        setGenerationState({
          isGenerating: true,
          error: null,
          generationComplete: false,
          completedVideoId: null,
          status: "streaming",
          finalReport: null,
          videoUrl: null,
        });
      } catch (err) {
        setGenerationState({
          isGenerating: false,
          error: err instanceof Error ? err.message : "Failed to start streaming.",
          generationComplete: false,
          completedVideoId: null,
          status: "failed",
          finalReport: null,
          videoUrl: null,
        });
      }
      return;
    }

    // Fallback to traditional API mode
    setGenerationState({
      isGenerating: true,
      error: null,
      generationComplete: false,
      completedVideoId: null,
      status: "starting",
      finalReport: null,
      videoUrl: null,
    });

    try {
      const response: VideoResponse = await agentApiPost(
        "/generate-video",
        {
          prompt,
          category: "وثائقي",
          content_type: "وثائقي",
          subtype: "الوثائقي التفسيري",
        },
      );
      setGenerationState((prevState) => ({
        ...prevState,
        isGenerating: true,
        status: "pending",
        completedVideoId: response.run_id,
      }));
    } catch (err) {
      setGenerationState({
        isGenerating: false,
        error: err instanceof Error ? err.message : "An unknown error occurred.",
        generationComplete: false,
        completedVideoId: null,
        status: "failed",
        finalReport: null,
        videoUrl: null,
      });
    }
  }, [prompt, generationState.isGenerating, isStreaming, useStreaming, startStreaming, duration, resolution, selectedMode]);

  useEffect(() => {
    if (generationState.status !== "pending" || !generationState.completedVideoId) {
      return;
    }

    const onMessage = (data: GenerationStatus) => {
      if (data.status === "completed" || data.status === "failed") {
        setGenerationState((prevState) => ({
          ...prevState,
          isGenerating: false,
          generationComplete: data.status === "completed",
          status: data.status,
          finalReport: data.final_report || null,
          error: data.error || null,
          videoUrl: (data as any).video_url || null,
        }));
      } else {
        setGenerationState((prevState) => ({
          ...prevState,
          status: data.status,
        }));
      }
    };

    const onError = (error: any) => {
      setGenerationState((prevState) => ({
        ...prevState,
        isGenerating: false,
        error: error instanceof Error ? error.message : "An unknown error occurred.",
        status: "failed",
      }));
    };

    const closeSse = agentApiSse(
      `/status/${generationState.completedVideoId}`,
      onMessage,
      onError
    );

    return () => {
      closeSse();
    };
  }, [generationState.status, generationState.completedVideoId]);

  const handleRetry = useCallback(() => {
    setGenerationState({
      isGenerating: false,
      error: null,
      generationComplete: false,
      completedVideoId: null,
      status: "idle",
      finalReport: null,
      videoUrl: null,
    });
  }, []);

  const handleCancel = useCallback(() => {
    setGenerationState(prev => ({
      ...prev,
      isGenerating: false,
      status: "cancelled"
    }));
  }, []);

  return (
    <>
      <style jsx global>{`
        body {
          background: #0a0a0a !important;
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }
        * {
          box-sizing: border-box;
        }
      `}</style>
      
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col w-full">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Empty State, Success State, or Streaming Display - Centered */}
          <div className="flex-1 flex items-start justify-center pt-8 sm:pt-16 pb-4">
            {useStreaming && (isStreaming || events.length > 0) ? (
              <div className="w-full max-w-4xl px-4 sm:px-6">
                <SoulStreamingDisplay
                  isStreaming={isStreaming}
                  events={events}
                  onStart={() => startGeneration()}
                  onPause={pauseStreaming}
                  onStop={stopStreaming}
                  onRetry={retryStreaming}
                  className="w-full"
                />
              </div>
            ) : generationState.generationComplete && generationState.videoUrl ? (
              <div className="text-center space-y-6 max-w-2xl px-4 sm:px-6">
                <div className="flex justify-center mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-b from-green-600/30 to-green-700/30 flex items-center justify-center shadow-2xl border border-green-500/30">
                    <Check className="w-12 h-12 text-green-400" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Video Ready! 🎉</h2>
                <p className="text-base text-[#888888] mb-6">Your video has been generated successfully</p>
                
                <div className="flex items-center justify-center gap-4">
                  <Button
                    asChild
                    size="lg"
                    className="rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-500 px-8 font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  >
                    <a href={generationState.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                      <Download className="w-5 h-5" />
                      Download Video
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-full border-white/20 bg-white/5 px-8 font-semibold hover:bg-white/10 transition-all duration-300"
                  >
                    <Link href="/my-videos" className="flex items-center gap-2">
                      <ExternalLink className="w-5 h-5" />
                      View in Library
                    </Link>
                  </Button>
                </div>
                
                <Button
                  onClick={handleRetry}
                  variant="ghost"
                  className="mt-4 text-[#888888] hover:text-white transition-colors"
                >
                  Create Another Video
                </Button>
              </div>
            ) : generationState.error ? (
              <div className="text-center space-y-6 max-w-2xl px-4 sm:px-6">
                <div className="flex justify-center mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-b from-red-600/30 to-red-700/30 flex items-center justify-center shadow-2xl border border-red-500/30">
                    <X className="w-12 h-12 text-red-400" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Generation Failed</h2>
                <p className="text-base text-[#888888] mb-2">{generationState.error}</p>
                
                <Button
                  onClick={handleRetry}
                  size="lg"
                  className="rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-500 px-8 font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-b from-[#3a3a3a] to-[#2a2a2a] flex items-center justify-center shadow-2xl">
                    <Folder className="w-12 h-12 text-[#5a5a5a]" />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-[#888888] mb-2">Empty</h2>
                <p className="text-sm text-[#666666]">Start your first creative content</p>
              </div>
            )}
          </div>

          {/* Status Display - Above Bottom Modal */}
          {generationState.completedVideoId && generationState.isGenerating && !useStreaming && (
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 mb-4">
              <EnhancedStatusDisplay
                runId={generationState.completedVideoId}
                onCancel={handleCancel}
                onRetry={handleRetry}
              />
            </div>
          )}

          {/* Streaming Status - Above Bottom Modal */}
          {useStreaming && isStreaming && (
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 mb-4">
              <Card className="bg-[#1a1a1a] border-[#2a2a2a] rounded-2xl shadow-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Activity className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">Soul Studio Live</h3>
                    <p className="text-sm text-[#888888]">
                      {currentAgent ? `${currentAgent.replace(/_/g, ' ')} agent is processing...` : 'Starting generation...'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-xs text-[#888888]">Live</span>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>

        {/* Bottom Creation Modal */}
        <div className="w-full">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-4 sm:pb-8">
            <Card className="bg-[#1a1a1a] border-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden">
              {/* Example Label */}
              <div className="px-6 pt-4 pb-2">
                <button 
                  className="text-xs text-[#888888] hover:text-white transition-colors flex items-center gap-1"
                  aria-label="View example prompts"
                  title="View example prompts"
                >
                  Example
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              <div className="px-6 pb-4">
                <div className="flex gap-4">
                  {/* First Frame Section */}
                  <div className="w-64 flex-shrink-0">
                    <Card className="bg-[#252525] border-[#333333] rounded-xl p-4 h-full">
                      <div className="flex flex-col h-full">
                        <div className="flex-1 flex flex-col items-center justify-center mb-3">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            id="image-upload"
                            disabled={generationState.isGenerating}
                          />
                          <label
                            htmlFor="image-upload"
                            className={`cursor-pointer flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#3a3a3a] rounded-lg hover:border-[#4a4a4a] transition-colors ${
                              generationState.isGenerating ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                          >
                            {uploadedImage ? (
                              <img src={uploadedImage} alt="Uploaded" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <>
                                <ImageIcon className="w-8 h-8 text-[#666666] mb-2" />
                                <span className="text-xs text-[#888888]">Add Image</span>
                              </>
                            )}
                          </label>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-white mb-1">First Frame</h3>
                          <p className="text-xs text-[#888888] leading-relaxed">
                            Select an image and use it as the first frame of the video
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Text Input Section */}
                  <div className="flex-1 flex flex-col">
                    <div className="relative flex-1 mb-4">
                      <Textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Refer to the image and describe the desired dynamic process."
                        className="w-full h-full min-h-[160px] bg-[#252525] border-[#333333] rounded-xl text-white placeholder:text-[#666666] resize-none focus:border-[#4a4a4a] transition-colors p-4 pr-20"
                        disabled={generationState.isGenerating}
                      />
                      <div className="absolute top-4 right-4 flex gap-2">
                        {prompt.trim() && (
                          <button
                            onClick={startGeneration}
                            disabled={generationState.isGenerating}
                            className="w-8 h-8 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Generate video"
                          >
                            {generationState.isGenerating ? (
                              <Loader2 className="w-5 h-5 text-white animate-spin" />
                            ) : (
                              <Check className="w-5 h-5 text-white" />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => setIsExpanded(!isExpanded)}
                          className="w-8 h-8 rounded-full bg-[#333333] hover:bg-[#3a3a3a] flex items-center justify-center transition-colors"
                          disabled={generationState.isGenerating}
                          aria-label="Close or minimize input"
                          title="Close or minimize input"
                        >
                          <X className="w-5 h-5 text-[#888888]" />
                        </button>
                      </div>
                    </div>

                    {/* Control Bar */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Video/Image to Video Toggle */}
                      <button
                        onClick={() => setSelectedMode("video")}
                        disabled={generationState.isGenerating}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 disabled:opacity-50 ${
                          selectedMode === "video"
                            ? "bg-[#333333] text-white"
                            : "text-[#888888] hover:text-white"
                        }`}
                      >
                        <VideoIcon className="w-3.5 h-3.5" />
                        Video
                      </button>
                      <button
                        onClick={() => setSelectedMode("image-to-video")}
                        disabled={generationState.isGenerating}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-50 ${
                          selectedMode === "image-to-video"
                            ? "bg-[#333333] text-white"
                            : "text-[#888888] hover:text-white"
                        }`}
                      >
                        Image to Video
                      </button>

                      <div className="w-px h-6 bg-[#333333]" />

                      {/* Streaming Toggle */}
                      <button
                        onClick={() => setUseStreaming(!useStreaming)}
                        disabled={generationState.isGenerating || isStreaming}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 disabled:opacity-50 ${
                          useStreaming
                            ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border border-purple-500/30"
                            : "bg-[#333333] text-white hover:bg-[#3a3a3a]"
                        }`}
                        aria-label="Toggle streaming mode"
                        title="Toggle streaming mode"
                      >
                        <Zap className="w-3 h-3" />
                        {useStreaming ? 'Live' : 'Batch'}
                      </button>

                      {/* Model Selector */}
                      <button 
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#333333] text-white hover:bg-[#3a3a3a] transition-colors disabled:opacity-50"
                        disabled={generationState.isGenerating || isStreaming}
                        aria-label="Select AI model"
                        title="Select AI model"
                      >
                        Soul Studio 2.5
                      </button>

                      {/* Enhanced Resolution Selector */}
                      <div className="relative group">
                        <button 
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#888888] hover:text-white hover:bg-[#2a2a2a] transition-colors disabled:opacity-50 flex items-center gap-1"
                          disabled={generationState.isGenerating || isStreaming}
                          aria-label="Select video resolution"
                          title="Select video resolution"
                        >
                          <VideoIcon className="w-3 h-3" />
                          {resolution}
                        </button>
                        {/* Resolution dropdown would go here */}
                      </div>

                      {/* Enhanced Duration Selector */}
                      <div className="relative group">
                        <button 
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#888888] hover:text-white hover:bg-[#2a2a2a] transition-colors disabled:opacity-50 flex items-center gap-1"
                          disabled={generationState.isGenerating || isStreaming}
                          aria-label="Select video duration"
                          title="Select video duration"
                        >
                          <Clock className="w-3 h-3" />
                          {duration}
                        </button>
                        {/* Duration dropdown would go here */}
                      </div>

                      <div className="flex-1" />

                      {/* Enhanced Utility Buttons */}
                      <button 
                        className="w-8 h-8 rounded-lg bg-[#2a2a2a] hover:bg-[#333333] flex items-center justify-center transition-colors disabled:opacity-50 group"
                        disabled={generationState.isGenerating || isStreaming}
                        aria-label="Add new scene"
                        title="Add new scene to video"
                        onClick={() => {
                          // Add new scene functionality
                          console.log('Add new scene clicked')
                        }}
                      >
                        <Plus className="w-4 h-4 text-[#888888] group-hover:text-white transition-colors" />
                      </button>
                      
                      <button 
                        className="w-8 h-8 rounded-lg bg-[#2a2a2a] hover:bg-[#333333] flex items-center justify-center transition-colors disabled:opacity-50 group"
                        disabled={generationState.isGenerating || isStreaming}
                        aria-label="Toggle streaming view"
                        title="Toggle between compact and detailed streaming view"
                        onClick={() => {
                          // Toggle streaming view mode
                          console.log('Toggle streaming view clicked')
                        }}
                      >
                        <Grid3x3 className="w-4 h-4 text-[#888888] group-hover:text-white transition-colors" />
                      </button>
                      
                      <button 
                        className="w-8 h-8 rounded-lg bg-[#2a2a2a] hover:bg-[#333333] flex items-center justify-center transition-colors disabled:opacity-50 group"
                        disabled={generationState.isGenerating || isStreaming}
                        aria-label="Soul Studio settings"
                        title="Open Soul Studio settings and preferences"
                        onClick={() => {
                          // Open settings menu
                          console.log('Soul Studio settings clicked')
                        }}
                      >
                        <Menu className="w-4 h-4 text-[#888888] group-hover:text-white transition-colors" />
                      </button>

                      {/* Enhanced Counter Badge - Shows streaming events */}
                      <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-xs font-medium text-purple-300 flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        {useStreaming ? events.length : 0}
                        {useStreaming && isStreaming && (
                          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}