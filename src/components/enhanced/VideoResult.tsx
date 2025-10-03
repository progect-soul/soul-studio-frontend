"use client"

import React, { memo } from "react"
import { 
  CheckCircle2,
  Play,
  Download,
  Share2
} from "lucide-react"
import { 
  Button,
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle
} from "@/components/ui"

interface VideoResultProps {
  finalVideo: any
  onGenerateAnother: () => void
}

export const VideoResult = memo<VideoResultProps>(({ finalVideo, onGenerateAnother }) => {
  if (!finalVideo) return null

  return (
    <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
          <CheckCircle2 className="w-5 h-5" />
          Video Generated Successfully!
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {finalVideo.summary && (
          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium mb-2">Generation Summary</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {finalVideo.summary}
            </p>
          </div>
        )}
        
        <div className="flex gap-2">
          <Button className="flex-1">
            <Play className="w-4 h-4 mr-2" />
            Preview Video
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        <Button 
          variant="ghost" 
          className="w-full"
          onClick={onGenerateAnother}
        >
          Generate Another Video
        </Button>
      </CardContent>
    </Card>
  )
})

VideoResult.displayName = "VideoResult"
