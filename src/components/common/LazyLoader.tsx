"use client"

import React, { lazy, Suspense, ComponentType } from 'react'
import { Skeleton } from "@/components/ui"

interface LazyLoaderProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  className?: string
}

// Generic lazy loader with skeleton fallback
export const LazyLoader: React.FC<LazyLoaderProps> = ({ 
  children, 
  fallback,
  className = "min-h-[200px]" 
}) => {
  const defaultFallback = (
    <div className={`space-y-3 ${className}`}>
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-32 w-full" />
    </div>
  )

  return (
    <Suspense fallback={fallback || defaultFallback}>
      {children}
    </Suspense>
  )
}

// Higher-order component for lazy loading
export function withLazyLoading<P extends object>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
  fallback?: React.ComponentType
) {
  const LazyComponent = lazy(importFn)
  
  const WrappedComponent: React.FC<P> = (props) => {
    const LoadingFallback = fallback || (() => (
      <div className="space-y-3 min-h-[200px]">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-32 w-full" />
      </div>
    ))

    return (
      <Suspense fallback={<LoadingFallback />}>
        <LazyComponent {...props} />
      </Suspense>
    )
  }

  const lazyDisplayName = (LazyComponent as { displayName?: string }).displayName
  WrappedComponent.displayName = `withLazyLoading(${lazyDisplayName || 'Component'})`
  
  return WrappedComponent
}

// Specific lazy loaders for heavy components
export const LazyVideoGenerationInterface = withLazyLoading(
  () => import('../enhanced/VideoGenerationInterface'),
  () => (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  )
)

export const LazyAIMultiModalGeneration = withLazyLoading(
  () => import('../ui/ai-gen'),
  () => (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  )
)

export const LazySplashCursor = withLazyLoading(
  () => import('../effects/splash-cursor'),
  () => null // No fallback needed for cursor effect
)
