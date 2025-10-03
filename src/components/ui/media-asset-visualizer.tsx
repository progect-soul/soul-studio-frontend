"use client"

import * as React from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { Image as ImageIcon, Video, Music, FileText, Download, Eye } from "lucide-react"
import styles from "./media-asset-visualizer.module.css"

interface MediaAsset {
  id?: string
  name?: string
  type?: string
  url?: string
  fallbackUrl?: string
  size?: number
  createdAt?: Date | string
  tags?: string[]
  local_path?: string
  source?: string
  timestamp?: string
  title?: string
  description?: string
  error?: string
  [key: string]: any
}

interface ErrorItem {
  task: string
  error: string
}

interface MediaAssetRegistry {
  gathered?: MediaAsset[]
  generated?: MediaAsset[]
  processed?: MediaAsset[]
  audio?: MediaAsset[]
  organized?: MediaAsset[]
  errors?: ErrorItem[]
}

interface MediaAssetVisualizerProps {
  mediaAssets?: MediaAssetRegistry
  assets?: MediaAsset[]
  loading?: boolean
  onPreview?: (asset: MediaAsset) => void
  onDownload?: (asset: MediaAsset) => void
  className?: string
}

const typeIcons: Record<string, any> = {
  image: ImageIcon,
  video: Video,
  audio: Music,
  document: FileText,
}

const typeColors: Record<string, string> = {
  image: "bg-green-100 text-green-800",
  video: "bg-blue-100 text-blue-800",
  audio: "bg-purple-100 text-purple-800",
  document: "bg-orange-100 text-orange-800",
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

export function MediaAssetVisualizer({
  mediaAssets,
  assets,
  loading = false,
  onPreview,
  onDownload,
  className,
}: MediaAssetVisualizerProps): React.ReactElement {
  const [loadedImages, setLoadedImages] = React.useState<Set<string>>(new Set());
  const [failedImages, setFailedImages] = React.useState<Set<string>>(new Set());
  // Virtual scrolling state - moved to top to avoid conditional hook calls
  const [visibleRange, setVisibleRange] = React.useState({ start: 0, end: 20 });
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Combine all assets from mediaAssets registry or use direct assets prop
  const allAssets = React.useMemo(() => {
    if (assets && Array.isArray(assets)) {
      return assets;
    }

    if (mediaAssets) {
      const combined: MediaAsset[] = [];

      // Safely add assets from each category
      if (mediaAssets.gathered && Array.isArray(mediaAssets.gathered)) {
        combined.push(...mediaAssets.gathered);
      }
      if (mediaAssets.generated && Array.isArray(mediaAssets.generated)) {
        combined.push(...mediaAssets.generated);
      }
      if (mediaAssets.processed && Array.isArray(mediaAssets.processed)) {
        combined.push(...mediaAssets.processed);
      }
      if (mediaAssets.audio && Array.isArray(mediaAssets.audio)) {
        combined.push(...mediaAssets.audio);
      }
      if (mediaAssets.organized && Array.isArray(mediaAssets.organized)) {
        combined.push(...mediaAssets.organized);
      }

      return combined;
    }

    return [];
  }, [mediaAssets, assets]);

  // Preload first few critical images
  React.useEffect(() => {
    const preloadImages = (assets: MediaAsset[]) => {
      assets.slice(0, 6).forEach((asset) => {
        if (asset.type === 'image' && asset.url) {
          const link = document.createElement('link');
          link.rel = 'preload';
          link.as = 'image';
          link.href = asset.url;
          document.head.appendChild(link);
        }
      });
    };

    if (assets && Array.isArray(assets)) {
      preloadImages(assets);
    } else if (mediaAssets) {
      const combined: MediaAsset[] = [];
      if (mediaAssets.gathered) combined.push(...mediaAssets.gathered);
      if (mediaAssets.generated) combined.push(...mediaAssets.generated);
      preloadImages(combined);
    }
  }, [assets, mediaAssets]);

  // Virtual scrolling effect
  React.useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const scrollTop = window.scrollY;
      const itemHeight = 300; // Approximate height of each card
      const containerTop = containerRef.current.offsetTop;
      const viewportHeight = window.innerHeight;
      
      const start = Math.max(0, Math.floor((scrollTop - containerTop) / itemHeight) - 5);
      const end = Math.min(allAssets.length, start + Math.ceil(viewportHeight / itemHeight) + 10);
      
      setVisibleRange({ start, end });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial calculation
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [allAssets.length]);

  if (loading) {
    return (
      <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", className)} data-testid="media-asset-visualizer">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full mb-4" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  // Show errors if they exist
  if (mediaAssets?.errors && Array.isArray(mediaAssets.errors) && mediaAssets.errors.length > 0) {
    return (
      <div className={cn("space-y-4", className)} data-testid="media-asset-visualizer">
        <div className="text-center py-8">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Media Asset Errors</h3>
          <p className="text-muted-foreground mb-4">Some issues occurred while loading media assets.</p>
        </div>
        <div className="space-y-2">
          {mediaAssets.errors.map((error, index) => (
            <div key={index} className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm font-medium text-red-800 dark:text-red-200">{error.task}</p>
              <p className="text-sm text-red-600 dark:text-red-400">{error.error}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!allAssets || allAssets.length === 0) {
    return (
      <div className={cn("text-center py-12", className)} data-testid="media-asset-visualizer">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No media assets found</h3>
        <p className="text-muted-foreground">Upload some files to get started.</p>
      </div>
    )
  }

  

  const visibleAssets = allAssets.slice(visibleRange.start, visibleRange.end);

  return (
    <div ref={containerRef} className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", className)} data-testid="media-asset-visualizer">
      {/* Spacer for items before visible range */}
      {visibleRange.start > 0 && (
        <div
          className={styles.virtualizerSpacer}
          style={{ height: visibleRange.start * 300 }}
        />
      )}
      
      {visibleAssets.map((asset, index) => {
        const actualIndex = visibleRange.start + index;
        // Safely determine asset type
        const assetType = asset.type || "document";
        const Icon = typeIcons[assetType] || FileText;

        // Generate a safe key
        const assetKey = asset.id || asset.local_path || asset.name || `asset-${actualIndex}`;

        // Safely get asset name
        const assetName = asset.name || asset.title || asset.local_path || "Unknown Asset";

        // Safely get creation date
        const createdDate = asset.createdAt
          ? (asset.createdAt instanceof Date ? asset.createdAt : new Date(asset.createdAt))
          : asset.timestamp
          ? new Date(asset.timestamp)
          : new Date();

        return (
          <Card key={assetKey} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <CardTitle className="text-sm truncate">{assetName}</CardTitle>
                </div>
                <Badge className={cn("text-xs", typeColors[assetType] || typeColors.document)}>
                  {assetType}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="aspect-video bg-muted rounded-md mb-4 flex items-center justify-center relative overflow-hidden">
                {assetType === "image" && asset.url ? (
                  <Image
                    src={failedImages.has(assetKey) && asset.fallbackUrl ? asset.fallbackUrl : asset.url}
                    alt={assetName}
                    fill
                    className="object-cover rounded-md transition-opacity duration-300"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    quality={75}
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R+Rw="
                    onLoad={() => {
                      setLoadedImages(prev => new Set(prev).add(assetKey));
                    }}
                    onError={() => {
                      console.warn(`Failed to load optimized image: ${asset.url}`);
                      if (asset.fallbackUrl && !failedImages.has(assetKey)) {
                        setFailedImages(prev => new Set(prev).add(assetKey));
                      }
                    }}
                  />
                ) : (
                  <Icon className="h-8 w-8 text-muted-foreground" />
                )}
              </div>

              <div className="space-y-2 mb-4">
                {asset.size && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Size:</span>
                    <span>{formatFileSize(asset.size)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Created:</span>
                  <span>{createdDate.toLocaleDateString()}</span>
                </div>
                {asset.source && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Source:</span>
                    <span className="truncate">{asset.source}</span>
                  </div>
                )}
              </div>

              {asset.tags && Array.isArray(asset.tags) && asset.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {asset.tags.map((tag, tagIndex) => (
                    <Badge key={`${assetKey}-tag-${tagIndex}`} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {asset.error && (
                <div className="mb-4 p-2 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-600 dark:text-red-400">
                  Error: {asset.error}
                </div>
              )}

              <div className="flex gap-2">
                {onPreview && asset.url && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPreview(asset)}
                    className="flex-1"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Preview
                  </Button>
                )}
                {onDownload && asset.url && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDownload(asset)}
                    className="flex-1"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
      
      {/* Spacer for items after visible range */}
      {visibleRange.end < allAssets.length && (
        <div
          className={styles.virtualizerSpacer}
          style={{ height: (allAssets.length - visibleRange.end) * 300 }}
        />
      )}
    </div>
  )
}