"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Image from "next/image"
import {
  MessageCircle,
  Sparkles,
  Wand2,
  Loader2,
  Play,
  Pause,
  RotateCw,
  History,
  AlertCircle,
  Palette,
  ImageIcon,
  Sun,
  User,
  Monitor,
  Cpu,
  Ratio,
  Film,
  CuboidIcon as Cube,
  ArrowLeft,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
} from "lucide-react"

import { 
  Tabs, 
  TabsList, 
  TabsTrigger,
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue,
  Textarea,
  Slider,
  Switch,
  Label,
  Button,
  Popover, 
  PopoverContent, 
  PopoverTrigger,
  Card, 
  CardContent,
  Input
} from "@/components/ui"
import { videoOptions, type VideoOption, type ContentType, type Subtype } from "../../app/getting-started/ai-assistance/video-options";


type GenerationMode = "video"

interface HistoryItem {
  id: string
  type: GenerationMode
  url: string
  prompt: string
  timestamp: Date
}

type StepStatus = "pending" | "in_progress" | "completed" | "failed";

interface GenerationStep {
  id: string;
  text: string;
  status: StepStatus;
}

export function AIMultiModalGeneration() {
  const [mode, setMode] = useState<GenerationMode>("video")
  const [showForm, setShowForm] = useState(true)
  const [showHistory, setShowHistory] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRotating, setIsRotating] = useState(false)
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [prompt, setPrompt] = useState("")
  const [runId, setRunId] = useState<string | null>(null)
  const [detailedStatus, setDetailedStatus] = useState<string | null>(null)
  const [agentTextMessage, setAgentTextMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<VideoOption | null>(videoOptions[0]);
  const [selectedContentType, setSelectedContentType] = useState<ContentType | null>(videoOptions[0].content_types[0]);
  const [selectedSubtype, setSelectedSubtype] = useState<Subtype | null>(videoOptions[0].content_types[0].subtypes[0]);
  const initialSteps: GenerationStep[] = [
    { id: 'search', text: 'Searching for information...', status: 'pending' },
    { id: 'script', text: 'Generating script...', status: 'pending' },
    { id: 'assets', text: 'Acquiring visual assets...', status: 'pending' },
    { id: 'speech', text: 'Generating voiceover...', status: 'pending' },
    { id: 'video', text: 'Assembling video...', status: 'pending' },
  ];
  const [generationSteps, setGenerationSteps] = useState<GenerationStep[]>(initialSteps);


  const [generatedItems, setGeneratedItems] = useState<HistoryItem[]>([
    {
      id: "1",
      type: "video",
      url: "https://ferf1mheo22r9ira.public.blob.vercel-storage.com/profile-mjss82WnWBRO86MHHGxvJ2TVZuyrDv.jpeg",
      prompt: "Portrait of a woman with orange background",
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
    },
    {
      id: "2",
      type: "video",
      url: "https://ferf1mheo22r9ira.public.blob.vercel-storage.com/profile-mjss82WnWBRO86MHHGxvJ2TVZuyrDv.jpeg",
      prompt: "Professional headshot with blue background",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
    },
  ])

  // Different placeholder prompts based on the mode
  const getPlaceholderPrompt = () => {
    if (mode === 'video' && selectedSubtype) {
      return `Create a ${selectedSubtype.name.toLowerCase()} video about...`;
    }
    return "Describe the video you want the AI to create. Be as detailed as possible, including scene descriptions, character actions, and the desired mood.";
  };

  // Different loading texts based on the mode
  const getLoadingTexts = () => {
    if (mode === 'video' && selectedSubtype) {
      return [
        `Generating frames for your ${selectedSubtype.name.toLowerCase()} video...`,
        `Applying effects for a ${selectedContentType?.type.toLowerCase()} style...`,
        `Rendering your ${selectedCategory?.category.toLowerCase()} video...`,
      ];
    }
    return ["Generating video frames...", "Applying motion effects...", "Rendering your video..."];
  };

  useEffect(() => {
    if (selectedSubtype) {
      setPrompt(selectedSubtype.example_prompt.replace("مثال: ", ""));
    }
  }, [selectedSubtype]);


  // Loading progress effect
  useEffect(() => {
    if (!isLoading) {
      setProgress(0)
      return
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + (mode === "video" ? 1.5 : 0.5)
      })
    }, 30)

    return () => clearInterval(interval)
  }, [isLoading, mode])

  // Loading text rotation effect
  useEffect(() => {
    if (!isLoading) return

    const currentLoadingTexts = getLoadingTexts();
    const interval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % currentLoadingTexts.length)
    }, 1500)

    return () => clearInterval(interval)
  }, [isLoading, mode, selectedSubtype])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setShowForm(false)
    setIsLoading(true)
    setError(null)
    setProgress(0)
    setCurrentTextIndex(0) // Reset loading text
    setGenerationSteps(initialSteps); // Reset steps

    const currentLoadingTexts = getLoadingTexts();

    // Start loading text rotation early
    const loadingTextInterval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % currentLoadingTexts.length)
    }, 1500)

    try {
      // Step 1: Initial request to generate content
      const videoResponse = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          category: selectedCategory?.category,
          content_type: selectedContentType?.type,
          subtype: selectedSubtype?.name,
        }),
      })

      if (!videoResponse.ok) {
        const errorData = await videoResponse.json().catch(() => ({ message: 'Failed to start generation. Server returned an error.' }))
        throw new Error(errorData.message || `Failed to start generation. Status: ${videoResponse.status}`)
      }

      const { run_id, message } = await videoResponse.json()
      if (!run_id) {
        throw new Error('Failed to get run_id from the server.')
      }

      setRunId(run_id);
      setDetailedStatus(`${typeof message !== 'undefined' && message ? message : 'Request received.'} Run ID: ${run_id}. Polling for updates...`);
      setAgentTextMessage(null);
      setErrorMessage(null);

      // Step 2: Polling for status
      let statusData
      let attempts = 0
      const maxAttempts = 120 // Approx 10 minutes if polling every 5 seconds
      const pollInterval = 5000 // 5 seconds

      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval))
        const statusResponse = await fetch(`/api/status/${run_id}`) // Ensure this path is correctly proxied

        if (!statusResponse.ok) {
          console.warn(`Polling attempt ${attempts + 1} failed with status: ${statusResponse.status}`)
          attempts++
          if (attempts > 5 && statusResponse.status !== 200) {
            throw new Error('Failed to get status updates after multiple attempts.')
          }
          continue
        }

        statusData = await statusResponse.json()
        if (statusData.final_report && statusData.final_report.summary && !agentTextMessage) {
          setAgentTextMessage(statusData.final_report.summary);
        }
        setProgress(((attempts + 1) / maxAttempts) * 100);

        // Update generation steps based on backend events
        if (statusData.events && statusData.events.tool_calls) {
          const toolName = statusData.events.tool_calls[0].name;
          const toolToStepMap: { [key: string]: string } = {
            'search_serper_adapter': 'search',
            'generate_script_tool_adapter': 'script',
            'acquire_visual_asset_adapter': 'assets',
            'convert_script_to_speech_adapter': 'speech',
            'create_video_from_assets_adapter': 'video',
          };
          const stepId = toolToStepMap[toolName];
          if (stepId) {
            setGenerationSteps(prevSteps => {
              const newSteps = [...prevSteps];
              const stepIndex = newSteps.findIndex(s => s.id === stepId);
              if (stepIndex !== -1) {
                for (let i = 0; i < stepIndex; i++) {
                  newSteps[i].status = 'completed';
                }
                newSteps[stepIndex].status = 'in_progress';
              }
              return newSteps;
            });
          }
        }

        if (statusData.status === 'completed') {
          setGenerationSteps(prevSteps => prevSteps.map(s => ({ ...s, status: 'completed' })));
          const newItem: HistoryItem = {
            id: run_id,
            type: mode,
            url: statusData.final_report?.url || statusData.final_report?.video_url || statusData.final_report?.image_url || "https://via.placeholder.com/512?text=Video+Ready",
            prompt: prompt || "AI generated content",
            timestamp: new Date(),
          }
          setGeneratedItems((prev) => [newItem, ...prev])
          setShowForm(false)
          setIsLoading(false)
          setProgress(100)
          clearInterval(loadingTextInterval) // Stop loading text rotation
          return
        } else if (statusData.status === 'failed') {
          setGenerationSteps(prevSteps => {
            const newSteps = [...prevSteps];
            const inProgressIndex = newSteps.findIndex(s => s.status === 'in_progress');
            if (inProgressIndex !== -1) {
              newSteps[inProgressIndex].status = 'failed';
            }
            return newSteps;
          });
          throw new Error(statusData.error || 'Generation process failed on the backend.')
        }
        attempts++
      }

      if (attempts >= maxAttempts && statusData?.status !== 'completed') {
        throw new Error('Generation timed out after maximum polling attempts.')
      }

    } catch (err: any) {
      setError(err.message || `Failed to generate ${mode}. Please try again.`)
      setShowForm(true)
    } finally {
      setIsLoading(false)
      clearInterval(loadingTextInterval) // Ensure interval is cleared on error or timeout
    }
  }

  const handleBackToSettings = () => {
    setShowForm(true)
    setShowHistory(false)
    setError(null)
  }

  const handleModeChange = (newMode: GenerationMode) => {
    setMode(newMode)
    setShowForm(true)
    setShowHistory(false)
    setError(null)
  }

  const handleViewHistory = () => {
    setShowForm(false)
    setShowHistory(true)
  }

  const handleSelectHistoryItem = (id: string) => {
    const item = generatedItems.find((item) => item.id === id)
    if (item) {
      setMode(item.type)
      setShowHistory(false)
      setShowForm(false)
    }
  }

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value)
  }

  const applyPromptSuggestion = (suggestion: string) => {
    setPrompt(suggestion)
  }

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const toggleRotate = () => {
    setIsRotating(!isRotating)
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.round(diffMs / 60000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`

    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`

    return date.toLocaleDateString()
  }

  const filteredItems = generatedItems.filter((item) => item.prompt.toLowerCase().includes(searchQuery.toLowerCase()))

  // Render Header Component
  const renderHeader = () => (
    <div className="p-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center gap-3">
        <div>
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">AI Multi-Modal Generation</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Create stunning AI-generated content</p>
        </div>
      </div>
      <button
        type="button"
        aria-label="View generation history"
        title="View generation history"
        onClick={handleViewHistory}
        className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
      >
        <History className="w-4 h-4 text-zinc-500" />
      </button>
    </div>
  )

  // Render Error Component
  const renderError = () =>
    error && (
      <div className="m-4 px-4 py-3 flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 rounded-xl">
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
        <p>{error}</p>
      </div>
    )

  // Render Form Component
  const renderForm = () => (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 flex-1 p-4 justify-between">
      <div className="space-y-3">
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Category</Label>
              <Select
                value={selectedCategory?.category}
                onValueChange={(value) => {
                  const category = videoOptions.find((o: VideoOption) => o.category === value);
                  setSelectedCategory(category || null);
                  setSelectedContentType(category?.content_types[0] || null);
                  setSelectedSubtype(category?.content_types[0]?.subtypes[0] || null);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {videoOptions.map((option: VideoOption) => (
                    <SelectItem key={option.category} value={option.category}>{option.category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Content Type</Label>
              <Select
                value={selectedContentType?.type}
                onValueChange={(value) => {
                  const contentType = selectedCategory?.content_types.find((c: ContentType) => c.type === value);
                  setSelectedContentType(contentType || null);
                  setSelectedSubtype(contentType?.subtypes[0] || null);
                }}
                disabled={!selectedCategory}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select content type" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCategory?.content_types.map((contentType: ContentType) => (
                    <SelectItem key={contentType.type} value={contentType.type}>{contentType.type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Subtype</Label>
              <Select
                value={selectedSubtype?.name}
                onValueChange={(value) => {
                  const subtype = selectedContentType?.subtypes.find((s: Subtype) => s.name === value);
                  setSelectedSubtype(subtype || null);
                }}
                disabled={!selectedContentType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subtype" />
                </SelectTrigger>
                <SelectContent>
                  {selectedContentType?.subtypes.map((subtype: Subtype) => (
                    <SelectItem key={subtype.name} value={subtype.name}>{subtype.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {selectedSubtype && (
            <div className="mt-4 p-2 bg-zinc-100 dark:bg-zinc-800 rounded-md">
              <p className="text-sm text-zinc-500">{selectedSubtype.description}</p>
            </div>
          )}
        </Card>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-zinc-500" />
              <span className="text-sm text-zinc-500">Prompt</span>
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 px-2" aria-label="Show prompt suggestions" title="Show prompt suggestions">
                  <Wand2 className="w-3.5 h-3.5 text-zinc-500" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-2">
                <div className="space-y-1">
                  <h4 className="text-xs font-medium text-zinc-500">Suggestions</h4>
                  <div className="space-y-1">
                    {promptSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => applyPromptSuggestion(suggestion)}
                        className="w-full text-left p-2 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <Textarea
            value={prompt}
            onChange={handlePromptChange}
            placeholder={getPlaceholderPrompt()}
            className="w-full min-h-[80px] bg-zinc-100 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 rounded-xl focus:outline-none focus-visible:ring-offset-0 focus-visible:ring-0 focus-visible:border-zinc-900 dark:focus-visible:border-zinc-100"
          />
        </div>
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          className="w-full h-10 flex items-center justify-center gap-2 bg-gradient-to-r from-fuchsia-500 to-violet-500 hover:from-fuchsia-600 hover:to-violet-600 text-white text-sm font-medium rounded-xl transition-colors self-end"
        >
          <Sparkles className="w-4 h-4" />
          Generate Video
        </button>
      </div>
    </form>
  );

  const aiModels = {
    video: [
      { value: "gen-2", label: "Gen-2" },
      { value: "model-1", label: "Model 1" },
    ],
  };

  const resolutions = {
    video: [
      { value: "1024x576", label: "1024x576 (16:9)" },
      { value: "576x1024", label: "576x1024 (9:16)" },
      { value: "512x512", label: "512x512 (1:1)" },
    ],
  };


  // Render Preview Component
  const renderPreview = () => (
    <div className="p-4">
      <div className="rounded-xl mb-4 flex items-center justify-center">
        {isLoading ? (
          <Card className="w-full max-w-md border-0 shadow-none bg-transparent">
            <CardContent className="flex flex-col items-center gap-4 p-6">
              <div className="space-y-4 w-full">
                {generationSteps.map((step) => (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className="w-6 h-6 flex items-center justify-center">
                      {step.status === 'pending' && <Clock className="w-5 h-5 text-zinc-400" />}
                      {step.status === 'in_progress' && <Loader2 className="w-5 h-5 text-fuchsia-500 animate-spin" />}
                      {step.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                      {step.status === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                    </div>
                    <span className={`text-sm ${step.status === 'pending' ? 'text-zinc-400' : 'text-zinc-700 dark:text-zinc-300'}`}>
                      {step.text}
                    </span>
                  </div>
                ))}
              </div>
              <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden mt-4">
                {/* Dynamic width based on generation progress */}
                {/* eslint-disable-next-line react/forbid-dom-props */}
                <div
                  className="h-full bg-gradient-to-r from-fuchsia-500 to-violet-500 transition-all duration-300 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {detailedStatus && (
                <p className={`mt-4 ${errorMessage ? 'text-red-500' : 'text-green-500'}`}>
                  {detailedStatus}
                </p>
              )}
              {agentTextMessage && (
                <div className="mt-4 p-4 border border-gray-700 rounded-md bg-gray-800">
                  <p className="text-sm font-semibold mb-2">Agent's Response:</p>
                  <pre className="whitespace-pre-wrap text-gray-300">{agentTextMessage}</pre>
                </div>
              )}
              {errorMessage && (
                <p className="mt-4 text-red-500">
                  Error: {errorMessage}
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col items-center gap-2 w-full">
            <div className="relative w-full rounded-xl overflow-hidden aspect-square max-w-md mx-auto bg-zinc-100 dark:bg-zinc-800">
              {generatedItems[0]?.url ? (
                <Image
                  src={generatedItems[0].url}
                  alt={`AI generated ${mode}`}
                  fill
                  className={`rounded-xl object-contain ${isRotating ? "animate-spin-slow" : ""}`}
                  priority={true}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Film className="w-24 h-24 text-zinc-400 dark:text-zinc-600" />
                </div>
              )}

              {mode !== "video" && generatedItems[0]?.url && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
                    aria-label={isPlaying ? "Pause" : "Play"}
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 text-white" />
                    ) : (
                      <Play className="w-6 h-6 text-white ml-1" />
                    )}
                  </button>
                </div>
              )}

              {mode === "video" && generatedItems[0]?.url && (
                <button
                  type="button"
                  onClick={toggleRotate}
                  className="absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
                  aria-label="Toggle rotation"
                  title="Toggle rotation"
                >
                  <RotateCw className="w-4 h-4 text-white" />
                </button>
              )}
            </div>
            {generatedItems[0] && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 text-center truncate w-full max-w-md">
                Prompt: {generatedItems[0].prompt}
              </p>
            )}
          </div>
        )}
      </div>

      {!isLoading && (
        <div className="space-y-4">
          {renderGallery()}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleBackToSettings}
              className="w-full h-9 flex items-center justify-center gap-2 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm font-medium rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              Back to Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Render Gallery Component
  const renderGallery = () => {
    const items = generatedItems.slice(0, 3)
    if (items.length === 0) return null

    return (
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-zinc-500">Recent Generations</h4>
        <div className="grid grid-cols-4 gap-2">
          {items.map((item) => (
            <div key={item.id} className="relative group aspect-square rounded-lg overflow-hidden">
              <Image
                src={item.url || "/placeholder.svg?height=100&width=100"}
                alt={item.prompt}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 25vw, (max-width: 1200px) 15vw, 10vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1.5">
                <div className="flex items-center gap-1">
                  {item.type === "video" && <Film className="w-3 h-3 text-white" />}
                  <span className="text-[10px] text-white truncate">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Render History Component
  const renderHistory = () => (
    <div className="flex flex-col h-full p-4 space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleBackToSettings}
          className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          aria-label="Back to settings"
          title="Back to settings"
        >
          <ArrowLeft className="w-4 h-4 text-zinc-500" />
        </button>
        <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Generation History</h3>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <Input
          type="text"
          placeholder="Search by prompt..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-zinc-100 dark:bg-zinc-800 border-none text-sm"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <Clock className="w-8 h-8 text-zinc-400 mb-2" />
            <p className="text-sm text-zinc-500">No generations found</p>
            {searchQuery && <p className="text-xs text-zinc-400 mt-1">Try a different search term</p>}
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => handleSelectHistoryItem(item.id)}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
            >
              <div className="relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                <Image
                  src={item.url || "/placeholder.svg?height=48&width=48"}
                  alt={item.prompt}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-zinc-900 dark:text-zinc-100 truncate">{item.prompt}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-[10px] text-zinc-500">{formatDate(item.timestamp)}</span>
                  <span className="text-[10px] text-zinc-400">•</span>
                  <span className="text-[10px] text-zinc-500 capitalize">{item.type}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )

  return (
    <div className="group relative overflow-hidden w-full max-w-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] min-h-[600px] flex flex-col justify-between gap-2">
      {renderHeader()}

      <Tabs value={mode} onValueChange={(value) => handleModeChange(value as GenerationMode)} className="w-full px-4">
        <TabsList className="grid grid-cols-1 w-full">
          <TabsTrigger value="video" className="flex items-center gap-2">
            <Film className="w-4 h-4" />
            <span>Video</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex-1 overflow-hidden flex flex-col">
        {renderError()}

        {showHistory ? renderHistory() : showForm ? renderForm() : renderPreview()}
      </div>
    </div>
  )
}

export default AIMultiModalGeneration
