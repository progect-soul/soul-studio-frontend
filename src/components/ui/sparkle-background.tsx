"use client"

import * as React from "react"
import { SparklesCore } from "@/components/ui/sparkles"

export function SparkleBackground(): React.ReactElement {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <SparklesCore
        id="sparkle-background"
        background="transparent"
        minSize={0.4}
        maxSize={1.2}
        particleDensity={40}
        className="w-full h-full"
        particleColor="#a855f7"
        speed={0.3}
      />
    </div>
  )
}