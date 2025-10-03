"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface AILogoProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg"
  animated?: boolean
}

const AILogo = React.forwardRef<HTMLDivElement, AILogoProps>(
  ({ className, size = "md", animated = true, ...props }, ref) => {
    const sizeClasses = {
      sm: "w-8 h-8",
      md: "w-12 h-12",
      lg: "w-16 h-16",
    }

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500",
          sizeClasses[size],
          animated && "animate-pulse",
          className
        )}
        {...props}
      >
        <div className="absolute inset-1 rounded-full bg-background flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className={cn(
              "text-foreground",
              size === "sm" ? "w-4 h-4" : size === "md" ? "w-6 h-6" : "w-8 h-8"
            )}
          >
            <path
              d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"
              fill="currentColor"
            />
            <path
              d="M19 15L19.5 17.5L22 18L19.5 18.5L19 21L18.5 18.5L16 18L18.5 17.5L19 15Z"
              fill="currentColor"
            />
            <path
              d="M5 9L5.5 11.5L8 12L5.5 12.5L5 15L4.5 12.5L2 12L4.5 11.5L5 9Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    )
  }
)
AILogo.displayName = "AILogo"

export { AILogo }