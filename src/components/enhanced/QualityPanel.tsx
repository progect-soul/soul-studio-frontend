"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export interface QualityMetricsUI {
  sfx_quality_score?: number
  narration_quality_score?: number
  timeline_quality_score?: number
  overall_quality_score?: number
  quality_history?: Array<{
    timestamp: string
    component: string
    score: number
    level: string
    passes_gate: boolean
  }>
}

function levelFor(score?: number): { label: string; color: string } {
  if (score === undefined) return { label: "—", color: "bg-gray-300 dark:bg-gray-700" }
  if (score >= 0.90) return { label: "Broadcast", color: "bg-emerald-500" }
  if (score >= 0.80) return { label: "Professional", color: "bg-blue-500" }
  if (score >= 0.60) return { label: "Needs improvement", color: "bg-amber-500" }
  return { label: "Poor", color: "bg-rose-500" }
}

function Gate({ label, score, threshold }: { label: string; score?: number; threshold: number }) {
  const pct = typeof score === 'number' ? Math.max(0, Math.min(100, Math.round(score * 100))) : 0
  const pass = (score ?? 0) >= threshold
  const lvl = levelFor(score)
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Badge variant={pass ? "default" : "destructive"}>{pass ? "PASS" : "FAIL"}</Badge>
      </div>
      <div className="h-2 w-full rounded bg-gray-200 dark:bg-gray-800 overflow-hidden">
        {/* Dynamic width based on score percentage */}
        {/* eslint-disable-next-line react/forbid-dom-props */}
        <div className={`h-2 ${lvl.color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Score: {(score ?? 0).toFixed(2)}</span>
        <span>Threshold: {threshold.toFixed(2)}</span>
        <span className="font-medium">{lvl.label}</span>
      </div>
    </div>
  )
}

export function QualityPanel({ metrics }: { metrics?: QualityMetricsUI | null }) {
  if (!metrics) return null
  const { sfx_quality_score, narration_quality_score, timeline_quality_score, overall_quality_score, quality_history } = metrics
  const overall = levelFor(overall_quality_score)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Quality Monitoring
          <Badge className={overall.color.replace('bg-', 'bg-')}>{overall.label}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Gate label="SFX" score={sfx_quality_score} threshold={0.80} />
          <Gate label="Narration" score={narration_quality_score} threshold={0.85} />
          <Gate label="Timeline" score={timeline_quality_score} threshold={0.85} />
        </div>

        {quality_history && quality_history.length > 0 && (
          <div className="mt-4">
            <div className="text-sm font-medium mb-2">Recent quality checks</div>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {quality_history.slice(-6).reverse().map((h, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground w-28 capitalize">{h.component}</span>
                  <div className="flex-1 mx-2 h-1.5 rounded bg-gray-200 dark:bg-gray-800 overflow-hidden">
                    {/* Dynamic width based on history score */}
                    {/* eslint-disable-next-line react/forbid-dom-props */}
                    <div className={`h-1.5 ${levelFor(h.score).color}`} style={{ width: `${Math.round(h.score * 100)}%` }} />
                  </div>
                  <span className="w-10 text-right tabular-nums">{h.score.toFixed(2)}</span>
                  <Badge variant={h.passes_gate ? "default" : "destructive"} className="ml-2">
                    {h.passes_gate ? "PASS" : "FAIL"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default QualityPanel

