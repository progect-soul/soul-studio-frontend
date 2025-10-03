"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { MediaAssetVisualizer } from '@/components/ui/media-asset-visualizer';
import { GCSAssetBrowser } from '@/components/ui/gcs-asset-browser';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle } from "lucide-react";

export default function MediaAssetsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  // Define API response types
  interface SupabaseAssetItem { // Renamed from FirebaseItem
    name: string;
    url: string;
    type: string; // 'video' | 'image'
    createdAt?: string;
    // Add other fields if returned by your /api/user-assets endpoint
  }

  interface UserAssetsResponse { // New interface for the /api/user-assets response
    items: SupabaseAssetItem[];
  }

  interface StatusApiResponse {
    run_id?: string;
    errors?: {
      task?: string;
      error: string | any;
    }[];
    dependency_validation?: {
      task_dependency_graph?: Record<string, any>;
      failed_dependencies?: Record<string, any>;
    };
    task_results?: Record<string, any>;
  }

  interface MediaAsset {
    type: string;
    local_path: string;
    source: string;
    timestamp: string;
    url?: string;
    title?: string;
    description?: string;
    error?: string;
    [key: string]: any;
  }

  interface ErrorItem {
    task: string;
    error: string;
  }

  interface MediaAssetRegistry {
    gathered: MediaAsset[];
    generated: MediaAsset[];
    processed: MediaAsset[];
    audio: MediaAsset[];
    organized: MediaAsset[];
    errors: ErrorItem[];
  }

  const [mediaAssets, setMediaAssets] = useState<MediaAssetRegistry>({
    gathered: [] as MediaAsset[],
    generated: [] as MediaAsset[],
    processed: [] as MediaAsset[],
    audio: [] as MediaAsset[],
    organized: [] as MediaAsset[],
    errors: [] as ErrorItem[]
  });

  // Empty fallback data structures, wrapped in useMemo
  const emptyUserAssetsResponse = useMemo<UserAssetsResponse>(() => ({ items: [] }), []);
  const emptyStatusData = useMemo<StatusApiResponse>(() => ({
    run_id: 'initial_run',
    errors: [],
    dependency_validation: {
      task_dependency_graph: {},
      failed_dependencies: {}
    },
    task_results: {}
  }), []);

  // Function to fetch the latest run data, wrapped in useCallback
  const fetchLatestRunData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Import the API utility functions
      const { apiGet, isApiAvailable } = await import('@/utils/api');

      // Check if the API is available
      const apiAvailable = await isApiAvailable();
      if (!apiAvailable) {
        console.log('API is not available, using fallback data');
        throw new Error('API is not available');
      }

      // Build requests array
      const requests: Promise<any>[] = [
        apiGet<any>('user-assets', undefined, { mediaAssets: emptyUserAssetsResponse }),
      ];
      if (runId) {
        requests.push(
          apiGet<StatusApiResponse>(`status/${runId}`, undefined, emptyStatusData)
        );
      }

      const results = await Promise.all(requests);
      const userAssetResponse = results[0] as any;
      const statusData = runId ? (results[1] as StatusApiResponse) : null;

      // Extract media assets from the new API response structure
      const userAssetData = userAssetResponse.mediaAssets || emptyUserAssetsResponse;

      // Update run ID if we received it from status endpoint
      if (statusData && statusData.run_id) {
        setRunId(statusData.run_id);
      }

      // Process media assets from the new API structure
      const processedMediaAssets: MediaAssetRegistry = {
        gathered: userAssetData.gathered || [],
        generated: userAssetData.generated || [],
        processed: userAssetData.processed || [],
        audio: userAssetData.audio || [],
        organized: userAssetData.organized || [],
        errors: userAssetData.errors || []
      };

      // Define error item type
      interface StatusError {
        task?: string;
        error: string | any;
      }

      // Add any errors from status data
      if (statusData && statusData.errors && Array.isArray(statusData.errors)) {
        processedMediaAssets.errors = statusData.errors.map((error: StatusError) => ({
          task: error.task || 'Unknown task',
          error: typeof error.error === 'string' ? error.error : JSON.stringify(error.error)
        }));
      }

      // Set media assets
      setMediaAssets(processedMediaAssets);
    } catch (err) {
      // Improved error logging with structured details
      console.error('Error fetching run data:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        name: err instanceof Error ? err.name : 'N/A',
        stack: err instanceof Error ? err.stack : 'N/A'
      });

      // Use fallback data when API is unavailable
      // Removed unused apiGet import: const { apiGet } = await import('@/utils/api');
      console.warn("API call failed in try block. Attempting to use fallback data.");

      try {
        // Use empty fallback data
        const userAssetData = emptyUserAssetsResponse; // Updated variable name
        const statusData = emptyStatusData;


        // Set run ID from fallback data
        setRunId(statusData.run_id || 'initial_run');

        // Process the fallback data
        const processedMediaAssets: MediaAssetRegistry = {
          gathered: [] as MediaAsset[],
          generated: [] as MediaAsset[],
          processed: [] as MediaAsset[],
          audio: [] as MediaAsset[],
          organized: [] as MediaAsset[],
          errors: [{ task: 'API Connection', error: 'Could not connect to backend API. Using offline mode.' }] as ErrorItem[]
        };

        // Explicitly use userAssetData here
        if (userAssetData.items && Array.isArray(userAssetData.items) && userAssetData.items.length === 0) {
          console.log("Processing empty fallback userAssetData.");
        }
        // Update state with fallback data
        setMediaAssets(processedMediaAssets);

        // Set a user-friendly error message
        setError('Using offline mode. Some features may be limited.');
        return;
      } catch (fallbackErr) {
        console.error('Error using fallback data:', fallbackErr);
      }

      // If fallback handling also fails, show error message
      if (err instanceof Error) {
        setError(`Failed to fetch data: ${err.message}`);
      } else {
        setError('Failed to fetch media asset data. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setLoading, setError, setRunId, setMediaAssets, emptyUserAssetsResponse, emptyStatusData]);

  // Fetch data on component mount
  useEffect(() => {
    fetchLatestRunData();
  }, [fetchLatestRunData]); // Dependency remains fetchLatestRunData as it's now stable

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Media Assets</h1>
          <Skeleton className="h-10 w-20" />
        </div>

        <Tabs defaultValue="gcs-assets">
          <TabsList>
            <TabsTrigger value="gcs-assets">GCS Assets</TabsTrigger>
            <TabsTrigger value="assets">Media Assets</TabsTrigger>
          </TabsList>

          <TabsContent value="gcs-assets" className="mt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-20" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Array(6).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-48 w-full" />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="assets" className="mt-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-72" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Array(6).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-48 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>


        </Tabs>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Media Assets</h1>
          <Button onClick={fetchLatestRunData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>

        <Card className="mt-8 border-red-200 bg-red-50 dark:bg-red-950/20">
          <CardHeader>
            <CardTitle className="flex items-center text-red-600">
              <AlertCircle className="mr-2 h-5 w-5" />
              Error Loading Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
            <Button variant="outline" className="mt-4" onClick={fetchLatestRunData}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Media Assets</h1>
          {runId && (
            <p className="text-muted-foreground">Run ID: {runId}</p>
          )}
        </div>
        <Button onClick={fetchLatestRunData}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="gcs-assets">
        <TabsList>
          <TabsTrigger value="gcs-assets">GCS Assets</TabsTrigger>
          <TabsTrigger value="assets">Media Assets</TabsTrigger>
        </TabsList>

        <TabsContent value="gcs-assets" className="mt-6">
          <GCSAssetBrowser />
        </TabsContent>

        <TabsContent value="assets" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Media Asset Registry</CardTitle>
              <CardDescription>
                View all media assets used in the video generation process
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MediaAssetVisualizer mediaAssets={mediaAssets} />
            </CardContent>
          </Card>
        </TabsContent>


      </Tabs>
    </div>
  );
}
