"use client";
import React, { useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import styles from "./optimized-sparkles.module.css";

interface OptimizedSparklesProps {
  id?: string;
  className?: string;
  background?: string;
  particleColor?: string;
  particleDensity?: number;
  minSize?: number;
  maxSize?: number;
  speed?: number;
}

export const OptimizedSparkles = React.memo((props: OptimizedSparklesProps) => {
  const {
    className,
    background = "transparent",
    particleColor = "#ffffff",
    particleDensity = 50,
    minSize = 1,
    maxSize = 3,
    speed = 2,
  } = props;

  const sparkles = useMemo(() => {
    return Array.from({ length: particleDensity }, (_, i) => ({
      id: i,
      size: Math.random() * (maxSize - minSize) + minSize,
      x: Math.random() * 100,
      y: Math.random() * 100,
      opacity: Math.random() * 0.8 + 0.2,
      animationDelay: Math.random() * 2,
      animationDuration: Math.random() * 2 + speed,
    }));
  }, [particleDensity, minSize, maxSize, speed]);

  return (
    <div
      className={cn("absolute inset-0 overflow-hidden pointer-events-none", styles.sparkleContainer, className)}
      // eslint-disable-next-line react/forbid-dom-props
      style={background ? { background } : undefined}
    >
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          className={`${styles.sparkle} animate-pulse`}
          // Dynamic positioning and styling required for sparkle effect
          // eslint-disable-next-line react/forbid-dom-props
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
            width: `${sparkle.size}px`,
            height: `${sparkle.size}px`,
            backgroundColor: particleColor,
            opacity: sparkle.opacity,
            animationDelay: `${sparkle.animationDelay}s`,
            animationDuration: `${sparkle.animationDuration}s`,
            boxShadow: `0 0 ${sparkle.size * 2}px ${particleColor}`,
          }}
        />
      ))}
    </div>
  );
});

OptimizedSparkles.displayName = "OptimizedSparkles";