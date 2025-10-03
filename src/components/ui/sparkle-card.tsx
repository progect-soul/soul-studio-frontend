"use client"

import * as React from "react";
import { useId } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import dynamic from 'next/dynamic';

// Dynamically import SparklesCore, disabling SSR
const SparklesCore = dynamic(
  () => import('@/components/ui/sparkles').then((mod) => mod.SparklesCore),
  { 
    ssr: false,
    loading: () => <div className="w-full h-full bg-black/5" />
  }
);

interface SparkleCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  particleDensity?: number;
  minSize?: number;
  maxSize?: number;
  particleColor?: string;
}

export function SparkleCard({
  children,
  className,
  particleDensity = 40,
  minSize = 0.2,
  maxSize = 0.6,
  particleColor = "#FFFFFF",
  ...props
}: SparkleCardProps) {
  // Use stable ID generation with useId
  const uniqueId = useId();
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  // Handle component mount
  React.useEffect(() => {
    setIsLoaded(true);
    return () => setIsLoaded(false);
  }, []);

  return (
    <Card 
      className={cn(
        "relative overflow-hidden", 
        hasError ? "bg-card" : "",
        className
      )} 
      {...props}
    >
      {/* Sparkle effect container */}
      {!hasError && isLoaded && (
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
          <React.Suspense fallback={<div className="w-full h-full bg-black/5" />}>
            <ErrorBoundary onError={() => setHasError(true)}>
              <SparklesCore
                id={`tsparticlescard-${uniqueId}`}
                background="transparent"
                minSize={minSize}
                maxSize={maxSize}
                particleDensity={particleDensity}
                className="w-full h-full"
                particleColor={particleColor}
              />
            </ErrorBoundary>
          </React.Suspense>
        </div>
      )}
      
      {/* Card content */}
      <div className="relative z-10">
        {children}
      </div>
    </Card>
  );
}

// Simple error boundary component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}
