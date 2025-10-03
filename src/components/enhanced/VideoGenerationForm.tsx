"use client"

import React, { memo } from "react"
import { Sparkles } from "lucide-react"
import { 
  Button,
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  Textarea,
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue,
  Label
} from "@/components/ui"

interface VideoGenerationRequest {
  prompt: string
  style?: string
  category?: string
  content_type?: string
  subtype?: string
}

interface VideoGenerationFormProps {
  prompt: string
  style: string
  category: string
  contentType: string
  subtype: string
  onPromptChange: (value: string) => void
  onStyleChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onContentTypeChange: (value: string) => void
  onSubtypeChange: (value: string) => void
  onSubmit: (e: React.FormEvent) => void
  isGenerating: boolean
}

const VIDEO_STYLES = [
  { value: "educational", label: "Educational" },
  { value: "entertainment", label: "Entertainment" },
  { value: "documentary", label: "Documentary" },
  { value: "promotional", label: "Promotional" },
  { value: "tutorial", label: "Tutorial" }
]

const VIDEO_CATEGORIES = [
  { value: "technology", label: "Technology" },
  { value: "science", label: "Science" },
  { value: "business", label: "Business" },
  { value: "health", label: "Health" },
  { value: "education", label: "Education" },
  { value: "entertainment", label: "Entertainment" }
]

export const VideoGenerationForm = memo<VideoGenerationFormProps>(({
  prompt,
  style,
  category,
  contentType,
  subtype,
  onPromptChange,
  onStyleChange,
  onCategoryChange,
  onContentTypeChange,
  onSubtypeChange,
  onSubmit,
  isGenerating
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          Enhanced Video Generation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Video Prompt</Label>
            <Textarea
              id="prompt"
              placeholder="Describe the video you want to create..."
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="style">Style</Label>
              <Select value={style} onValueChange={onStyleChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent>
                  {VIDEO_STYLES.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category (Optional)</Label>
              <Select value={category} onValueChange={onCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {VIDEO_CATEGORIES.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contentType">Content Type (Optional)</Label>
              <Select value={contentType} onValueChange={onContentTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select content type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="explainer">Explainer</SelectItem>
                  <SelectItem value="tutorial">Tutorial</SelectItem>
                  <SelectItem value="presentation">Presentation</SelectItem>
                  <SelectItem value="story">Story</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isGenerating}>
            <Sparkles className="w-4 h-4 mr-2" />
            Generate Video
          </Button>
        </form>
      </CardContent>
    </Card>
  )
})

VideoGenerationForm.displayName = "VideoGenerationForm"
