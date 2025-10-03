"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from 'next/image'; // Import next/image
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  ExternalLink, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  X 
} from "lucide-react"
import Link from "next/link"

interface MediaItem {
  type: "image" | "video"
  src: string
  alt?: string
  autoPlay?: boolean
  loop?: boolean
  muted?: boolean
  className?: string
}

interface MediaGalleryProps {
  media: MediaItem[]
  title?: string
  description?: string
  actionLink?: {
    text: string
    href: string
  }
  className?: string
  onDismiss?: () => void
}

export function MediaGallery({
  media,
  title,
  description,
  actionLink,
  className,
  onDismiss
}: MediaGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isHovered, setIsHovered] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const currentItem = media[currentIndex]
  const isVideo = currentItem?.type === "video"

  useEffect(() => {
    if (isVideo && videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(() => {
          // Autoplay might be blocked
          setIsPlaying(false)
        })
      } else {
        videoRef.current.pause()
      }
    }
  }, [isPlaying, isVideo, currentIndex])

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % media.length)
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + media.length) % media.length)
  }

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "group relative overflow-hidden rounded-lg bg-background shadow-md",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Media display */}
      <div className="relative aspect-video w-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full w-full"
          >
            {isVideo ? (
              <video
                ref={videoRef}
                src={currentItem.src}
                autoPlay={currentItem.autoPlay}
                loop={currentItem.loop}
                muted={currentItem.muted}
                className={cn("h-full w-full object-cover", currentItem.className)}
              />
            ) : (
              <Image
                src={currentItem.src}
                alt={currentItem.alt || "Media"}
                layout="fill" // Use fill layout
                objectFit="cover" // Maintain object-cover behavior
                className={cn(currentItem.className)} // Apply custom class if any
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Controls overlay */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/10 transition-opacity",
            isHovered || !isPlaying ? "opacity-100" : "opacity-0"
          )}
        >
          {/* Play/Pause button (only for videos) */}
          {isVideo && (
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-full bg-black/30 text-white hover:bg-black/50"
              onClick={togglePlayPause}
              type="button"
              aria-label={isPlaying ? "Pause video" : "Play video"}
              title={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6" />
              )}
            </Button>
          )}
        </div>

        {/* Navigation buttons */}
        {media.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "absolute left-1 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-black/30 text-white hover:bg-black/50 transition-opacity",
                isHovered ? "opacity-100" : "opacity-0"
              )}
              onClick={handlePrev}
              type="button"
              aria-label="Previous media"
              title="Previous media"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-black/30 text-white hover:bg-black/50 transition-opacity",
                isHovered ? "opacity-100" : "opacity-0"
              )}
              onClick={handleNext}
              type="button"
              aria-label="Next media"
              title="Next media"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {/* Pagination dots */}
        {media.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
            {media.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-all",
                  index === currentIndex
                    ? "bg-white w-3"
                    : "bg-white/50 hover:bg-white/80"
                )}
                onClick={() => setCurrentIndex(index)}
                aria-label={`Go to media ${index + 1}`}
                title={`Go to media ${index + 1}`}
                type="button"
              />
            ))}
          </div>
        )}
      </div>

      {/* Info section */}
      {(title || description || actionLink || onDismiss) && (
        <div className="flex items-center justify-between p-3">
          <div className="space-y-1">
            {title && <h3 className="font-medium">{title}</h3>}
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onDismiss && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={onDismiss}
                type="button"
                aria-label="Dismiss media gallery"
                title="Dismiss media gallery"
              >
                Dismiss
              </Button>
            )}
            {actionLink && (
              <Link
                href={actionLink.href}
                className="ml-auto flex items-center gap-1 text-primary hover:underline"
              >
                {actionLink.text} <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Dismiss button */}
      {onDismiss && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1 h-6 w-6 rounded-full opacity-70 hover:opacity-100"
          onClick={onDismiss}
          type="button"
          aria-label="Close media gallery"
          title="Close media gallery"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </motion.div>
  )
}
