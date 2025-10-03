"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Download, Play, Pause, Volume2, Image as ImageIcon, Music } from "lucide-react";
import { GCSAsset, GCSAssetsByCategory } from '@/lib/gcs';

interface GCSAssetsResponse {
  success: boolean;
  data: GCSAssetsByCategory;
  error?: string;
}

interface GCSAssetBrowserProps {
  onAssetSelect?: (asset: GCSAsset) => void;
}

export function GCSAssetBrowser({ onAssetSelect }: GCSAssetBrowserProps) {
  const [assets, setAssets] = useState<GCSAssetsByCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const fetchAssets = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/gcs-assets');
      const result: GCSAssetsResponse = await response.json();
      
      if (result.success && result.data) {
        setAssets(result.data);
      } else {
        setError(result.error || 'Failed to fetch assets');
      }
    } catch (err) {
      setError('Network error while fetching assets');
      console.error('Error fetching GCS assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleAudioPlay = (url: string) => {
    if (playingAudio === url) {
      // Stop current audio
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }
      setPlayingAudio(null);
    } else {
      // Stop previous audio
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }
      
      // Play new audio
      const audio = new Audio(url);
      audio.play();
      setAudioElement(audio);
      setPlayingAudio(url);
      
      audio.onended = () => {
        setPlayingAudio(null);
        setAudioElement(null);
      };
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const AssetCard = ({ asset }: { asset: GCSAsset }) => (
    <Card className="group hover:shadow-md transition-shadow cursor-pointer" 
          onClick={() => onAssetSelect?.(asset)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center space-x-2">
            {asset.type === 'image' && <ImageIcon className="h-4 w-4 text-blue-500" />}
            {asset.type === 'audio' && <Music className="h-4 w-4 text-green-500" />}
            {asset.type === 'video' && <Volume2 className="h-4 w-4 text-purple-500" />}
            <span className="font-medium text-sm truncate">{asset.name}</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {asset.type}
          </Badge>
        </div>
        
        {asset.type === 'image' && (
          <div className="mb-2">
            <img 
              src={asset.url} 
              alt={asset.name}
              className="w-full h-32 object-cover rounded"
              loading="lazy"
            />
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{typeof asset.size === 'number' ? formatFileSize(asset.size) : 'Unknown size'}</span>
          <div className="flex space-x-1">
            {asset.type === 'audio' && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAudioPlay(asset.url);
                }}
              >
                {playingAudio === asset.url ? 
                  <Pause className="h-3 w-3" /> : 
                  <Play className="h-3 w-3" />
                }
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                window.open(asset.url, '_blank');
              }}
            >
              <Download className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">GCS Media Assets</h2>
          <Skeleton className="h-10 w-20" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Assets</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchAssets} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!assets) return null;

  // Handle case where sounds might be undefined or null
  const soundGroups = assets.sounds ? Object.values(assets.sounds) as GCSAsset[][] : [];
  const totalSoundCount = soundGroups.reduce((sum, group) => sum + group.length, 0);
  const totalAssets = (assets.images?.length || 0) + totalSoundCount + (assets.other?.length || 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">GCS Media Assets</h2>
          <p className="text-muted-foreground">
            {totalAssets} assets from gs://modular-buffer-470805-video-storage/
          </p>
        </div>
        <Button onClick={fetchAssets} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="images" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="images">
            Images ({assets.images?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="sounds">
            Sounds ({totalSoundCount})
          </TabsTrigger>
          <TabsTrigger value="other">
            Other ({assets.other?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="images" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {(assets.images || []).map((asset, index) => (
              <AssetCard key={index} asset={asset} />
            ))}
          </div>
          {(assets.images?.length || 0) === 0 && (
            <p className="text-center text-muted-foreground py-8">No images found</p>
          )}
        </TabsContent>

        <TabsContent value="sounds" className="mt-6">
          {assets.sounds ? (
            <Tabs defaultValue="ambience" orientation="vertical" className="flex space-x-6">
              <TabsList className="flex flex-col h-fit">
                <TabsTrigger value="ambience">Ambience ({assets.sounds.ambience?.length || 0})</TabsTrigger>
                <TabsTrigger value="animals">Animals ({assets.sounds.animals?.length || 0})</TabsTrigger>
                <TabsTrigger value="sfx">SFX ({assets.sounds.sfx?.length || 0})</TabsTrigger>
                <TabsTrigger value="vehicles">Vehicles ({assets.sounds.vehicles?.length || 0})</TabsTrigger>
                <TabsTrigger value="other-sounds">Other ({assets.sounds.other?.length || 0})</TabsTrigger>
              </TabsList>
              
              <div className="flex-1">
                {(Object.entries(assets.sounds) as Array<[string, GCSAsset[]]>).map(([category, soundAssets]) => (
                  <TabsContent key={category} value={category === 'other' ? 'other-sounds' : category}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {soundAssets.map((asset, index) => (
                        <AssetCard key={index} asset={asset} />
                      ))}
                    </div>
                    {soundAssets.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No {category} sounds found
                      </p>
                    )}
                  </TabsContent>
                ))}
              </div>
            </Tabs>
          ) : (
            <p className="text-center text-muted-foreground py-8">No sound categories available</p>
          )}
        </TabsContent>

        <TabsContent value="other" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(assets.other || []).map((asset, index) => (
              <AssetCard key={index} asset={asset} />
            ))}
          </div>
          {(assets.other?.length || 0) === 0 && (
            <p className="text-center text-muted-foreground py-8">No other assets found</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
