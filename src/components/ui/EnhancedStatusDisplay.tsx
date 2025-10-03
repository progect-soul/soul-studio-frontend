"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CheckCircle, XCircle, Clock, AlertCircle, X, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface StatusItem {
  id: string
  label: string
  status: "pending" | "in_progress" | "completed" | "failed"
  description?: string
}

// Props for static status display
interface StaticStatusDisplayProps {
  items: StatusItem[]
  className?: string
}

// Props for run-based status display
interface RunStatusDisplayProps {
  runId: string
  onCancel?: () => void
  onRetry?: () => void
  className?: string
}

type EnhancedStatusDisplayProps = StaticStatusDisplayProps | RunStatusDisplayProps

// Type guard to check if props are for run-based display
function isRunStatusProps(props: EnhancedStatusDisplayProps): props is RunStatusDisplayProps {
  return 'runId' in props
}

const statusIcons = {
  pending: Clock,
  in_progress: AlertCircle,
  completed: CheckCircle,
  failed: XCircle,
}

const statusColors = {
  pending: "text-gray-400",
  in_progress: "text-blue-500 animate-pulse",
  completed: "text-green-500",
  failed: "text-red-500",
}

export function EnhancedStatusDisplay(props: EnhancedStatusDisplayProps): React.ReactElement {
  const isRun = isRunStatusProps(props);
  const runId = isRun ? (props as RunStatusDisplayProps).runId : null;
  const onCancel = isRun ? (props as RunStatusDisplayProps).onCancel : undefined;
  const onRetry = isRun ? (props as RunStatusDisplayProps).onRetry : undefined;
  const className = (props as any).className;
  const [status, setStatus] = React.useState<any>({ status: 'queued', progress: 0, message: 'Initializing...' });
  React.useEffect(() => {
    if (!runId) return;
    const eventSource = new EventSource(`/api/status/${runId}`);
    eventSource.onmessage = (event) => {
      try { const data = JSON.parse(event.data); setStatus(data); } catch (error) { console.error('Error parsing SSE data:', error); }
    };
    eventSource.onerror = (error) => { console.error('SSE connection error:', error); eventSource.close(); };
    return () => { eventSource.close(); };
  }, [runId]);
  if (isRun) {
    // Run-based status display with cancel/retry functionality
    // run-based rendering


    const getStatusIcon = () => {
      switch (status.status) {
        case 'completed':
          return <CheckCircle className="h-5 w-5 text-green-500" />
        case 'failed':
          return <XCircle className="h-5 w-5 text-red-500" />
        case 'running':
          return <AlertCircle className="h-5 w-5 text-blue-500 animate-pulse" />
        default:
          return <Clock className="h-5 w-5 text-yellow-500 animate-pulse" />
      }
    }
    
    return (
      <div className={cn("space-y-4 p-4 border border-purple-400/30 rounded-lg bg-black/20 backdrop-blur-sm", className)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-sm font-medium text-white">Processing Run: {runId}</span>
          </div>
          <div className="flex gap-2">
            {onCancel && status.status === 'running' && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                className="border-red-400/50 hover:bg-red-500/20 text-red-400 hover:text-red-300"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            )}
            {onRetry && status.status === 'failed' && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="border-blue-400/50 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Retry
              </Button>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-300">Status: {status.status}</span>
            <span className="text-gray-300">{status.progress || 0}%</span>
          </div>
          {status.progress > 0 && (
            <div className="w-full bg-gray-700 rounded-full h-2">
              {/* Dynamic width based on status progress */}
              {/* eslint-disable-next-line react/forbid-dom-props */}
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${status.progress}%` }}
              />
            </div>
          )}
          <div className="text-xs text-gray-400">
            {status.message || 'Processing your request...'}
          </div>
          {status.error && (
            <div className="text-xs text-red-400 bg-red-900/20 p-2 rounded">
              Error: {status.error}
            </div>
          )}
          {status.response && status.status === 'completed' && (
            <div className="text-xs text-green-400 bg-green-900/20 p-2 rounded">
              <strong>Result:</strong> {status.response}
            </div>
          )}
          {status.status === 'completed' && status.video_url && (
            <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-400">🎉 Video Ready!</span>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-green-400/50 hover:bg-green-500/20 text-green-400 hover:text-green-300"
                  onClick={() => window.open(status.video_url, '_blank')}
                >
                  Download Video
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  } else {
    // Static status display
    const { items, className } = props
    
    return (
      <div className={cn("space-y-4", className)}>
        {items.map((item) => {
          const Icon = statusIcons[item.status]
          return (
            <div key={item.id} className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <Icon className={cn("h-5 w-5", statusColors[item.status])} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {item.label}
                </p>
                {item.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }
}