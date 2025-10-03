"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/utils/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Grid3x3, List, Download, Trash2, Play, Clock, Video as VideoIcon } from "lucide-react";
import Link from "next/link";

interface UserAsset {
  url: string;
  name: string;
  type: string;
  createdAt?: string;
}

type ViewMode = "grid" | "list";

export default function MyVideosPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [videos, setVideos] = useState<UserAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/');
        return;
      }

      async function fetchVideos() {
        if (!user) return;
        setLoading(true);
        setError(null);
        try {
          const data = await apiGet<{ items: UserAsset[] }>(`/gcs-user-assets?userId=${user.id}`);
          setVideos(data.items || []);
        } catch (err) {
          console.error("Error fetching videos:", err);
          setError("Failed to load videos. Please try again later.");
          setVideos([]);
        } finally {
          setLoading(false);
        }
      }
      fetchVideos();
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="container mx-auto py-16 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2" data-component-name="MyVideosPage">
              My Videos
            </h1>
            <p className="text-slate-400">
              {videos.length} {videos.length === 1 ? "video" : "videos"} in your library
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              asChild
              className="rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-500 px-6 font-semibold shadow-lg shadow-purple-900/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/40 hover:scale-105"
            >
              <Link href="/getting-started">Create New Video</Link>
            </Button>
            
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 backdrop-blur-sm">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("grid")}
                className={`rounded-lg transition-all duration-300 ${
                  viewMode === "grid"
                    ? "bg-purple-500/20 text-purple-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("list")}
                className={`rounded-lg transition-all duration-300 ${
                  viewMode === "list"
                    ? "bg-purple-500/20 text-purple-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-6"></div>
            <p className="text-slate-400 text-lg">Loading your videos...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="bg-red-900/10 border-red-500/30 mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/20">
                <span className="text-red-400 text-xl">⚠️</span>
              </div>
              <div className="flex-1">
                <h3 className="text-red-300 font-semibold mb-1">Error Loading Videos</h3>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && !error && videos.length === 0 && (
        <Card className="border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl">
          <CardContent className="py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-purple-500/10 mx-auto mb-6">
              <VideoIcon className="h-10 w-10 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">No videos yet</h3>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Start creating amazing videos with AI. Your generated videos will appear here.
            </p>
            <Button
              asChild
              className="rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-500 px-8 font-semibold shadow-lg shadow-purple-900/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/40 hover:scale-105"
            >
              <Link href="/getting-started">Create Your First Video</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Videos Grid/List */}
      {!loading && !error && videos.length > 0 && (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              : "flex flex-col gap-4"
          }
        >
          {videos.map((video, idx) => (
            <Card
              key={video.url}
              className="group border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:shadow-xl hover:shadow-purple-900/20 hover:scale-[1.02] overflow-hidden"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <CardContent className={viewMode === "grid" ? "p-0" : "p-4 flex gap-4"}>
                {/* Video Preview */}
                <div className={`relative ${viewMode === "grid" ? "aspect-video" : "w-48 aspect-video flex-shrink-0"} bg-black/40 overflow-hidden`}>
                  <video 
                    className="w-full h-full object-cover"
                    preload="metadata"
                  >
                    <source src={video.url} type="video/mp4" />
                  </video>
                  
                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button 
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-black shadow-xl transition-transform duration-300 hover:scale-110"
                      aria-label="Play video"
                      title="Play video"
                    >
                      <Play className="h-6 w-6 ml-1" />
                    </button>
                  </div>
                </div>

                {/* Video Info */}
                <div className={`${viewMode === "grid" ? "p-4" : "flex-1"} flex flex-col`}>
                  <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {video.name}
                  </h3>
                  
                  {video.createdAt && (
                    <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-auto">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="flex-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all duration-300"
                      onClick={() => window.open(video.url, '_blank')}
                    >
                      <Download className="h-3.5 w-3.5 mr-1.5" />
                      Download
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all duration-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}