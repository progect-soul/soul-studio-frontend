"use client"

import React, { memo } from "react"
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Clock
} from "lucide-react"
import { 
  Card, 
  CardContent,
  Progress,
  Badge
} from "@/components/ui"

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
}

interface GenerationProgressProps {
  status: GenerationStatus | null
}

const ProgressSteps = memo<{ steps: ProgressStep[] }>(({ steps }) => (
  <div className="space-y-3">
    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
      Generation Progress
    </h4>
    {steps.map((step) => (
      <div key={step.id} className="flex items-center gap-3">
        <div className="w-6 h-6 flex items-center justify-center">
          {step.status === "pending" && <Clock className="w-4 h-4 text-gray-400" />}
          {step.status === "in_progress" && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
          {step.status === "completed" && <CheckCircle2 className="w-4 h-4 text-green-500" />}
          {step.status === "failed" && <XCircle className="w-4 h-4 text-red-500" />}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className={`text-sm font-medium ${
              step.status === "pending" ? "text-gray-400" : "text-gray-700 dark:text-gray-300"
            }`}>
              {step.name}
            </span>
            {step.status === "in_progress" && (
              <span className="text-xs text-blue-500">
                {Math.round(step.progress_percent)}%
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {step.description}
          </p>
          {step.status === "in_progress" && (
            <Progress value={step.progress_percent} className="mt-1 h-1" />
          )}
        </div>
      </div>
    ))}
  </div>
))

ProgressSteps.displayName = "ProgressSteps"

const CurrentStep = memo<{ currentStep: GenerationStatus['current_step'] }>(({ currentStep }) => {
  if (!currentStep) return null

  return (
    <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
      <CardContent className="pt-4">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
          <div>
            <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
              {currentStep.name}
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              {currentStep.description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})

CurrentStep.displayName = "CurrentStep"

const EstimatedCompletion = memo<{ estimated: GenerationStatus['estimated_completion'] }>(({ estimated }) => {
  if (!estimated) return null

  const { overall_progress_percent, estimated_remaining_seconds, completed_steps, total_steps } = estimated

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600 dark:text-gray-400">Overall Progress</span>
        <span className="font-medium">{Math.round(overall_progress_percent)}%</span>
      </div>
      <Progress value={overall_progress_percent} className="h-2" />
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{completed_steps} of {total_steps} steps completed</span>
        {estimated_remaining_seconds > 0 && (
          <span>~{Math.round(estimated_remaining_seconds / 60)} min remaining</span>
        )}
      </div>
    </div>
  )
})

EstimatedCompletion.displayName = "EstimatedCompletion"

const RecentUpdates = memo<{ updates: GenerationStatus['recent_updates'] }>(({ updates }) => {
  if (!updates?.length) return null

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
        Recent Updates
      </h4>
      <div className="space-y-1 max-h-32 overflow-y-auto">
        {updates.map((update, index) => (
          <div key={index} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {update.author}
              </Badge>
              <span className="text-gray-600 dark:text-gray-400">
                {update.message}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

RecentUpdates.displayName = "RecentUpdates"

export const GenerationProgress = memo<GenerationProgressProps>(({ status }) => {
  if (!status) return null

  return (
    <div className="space-y-6">
      <CurrentStep currentStep={status.current_step} />
      <EstimatedCompletion estimated={status.estimated_completion} />
      {status.detailed_progress?.steps && (
        <ProgressSteps steps={status.detailed_progress.steps} />
      )}
      <RecentUpdates updates={status.recent_updates} />
    </div>
  )
})

GenerationProgress.displayName = "GenerationProgress"
