"use client"

import React, { memo } from "react"
import { 
  AlertCircle,
  RefreshCw
} from "lucide-react"
import { 
  Alert, 
  AlertDescription,
  Button
} from "@/components/ui"

interface ErrorDisplayProps {
  error: string | null
  onRetry: () => void
}

export const ErrorDisplay = memo<ErrorDisplayProps>(({ error, onRetry }) => {
  if (!error) return null

  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <span>{error}</span>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      </AlertDescription>
    </Alert>
  )
})

ErrorDisplay.displayName = "ErrorDisplay"
