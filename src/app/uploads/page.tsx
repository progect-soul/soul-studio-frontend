"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Upload, AlertCircle, ExternalLink } from "lucide-react";
import Image from 'next/image';

// API response interfaces
interface FirebaseApiResponse {
  items: {
    name?: string;
    contentType?: string;
    timeCreated?: string;
    downloadUrl?: string;
    size?: number;
    [key: string]: any;
  }[];
}

interface UploadApiResponse {
  file_id: string;
  url: string;
  metadata: {
    originalName: string;
    size: number;
    type: string;
  };
}

interface UploadedFile {
  file_id: string;
  url: string;
  metadata: {
    originalName: string;
    size: number;
    type: string;
  };
}

export default function UploadsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Function to fetch uploaded files
  const fetchUploadedFiles = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Import the API utility functions
      const { apiGet } = await import('@/utils/api');
      
      // Use the new uploads endpoint with trailing slash
      const data = await apiGet<{ files: UploadedFile[] }>('uploads/');
      
      // Set the files directly since the API response matches our interface
      setUploadedFiles(data.files);
    } catch (err) {
      console.error('Error fetching uploaded files:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch uploaded files');
    } finally {
      setLoading(false);
    }
  };

  // Function to handle file upload
  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      // Import the API utility functions
      const { apiUpload } = await import('@/utils/api');
      
      // Use the new uploads endpoint with trailing slash
      const response = await apiUpload<UploadApiResponse>('uploads/', formData);
      
      // Add the new file to the list
      setUploadedFiles(prev => [...prev, response]);
      setSelectedFile(null);
    } catch (err) {
      console.error('Error uploading file:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Fetch uploaded files on component mount
  useEffect(() => {
    fetchUploadedFiles();
  }, []);

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Uploaded Files</h1>
        <Button onClick={fetchUploadedFiles}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>
      
      {/* File Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload New File</CardTitle>
          <CardDescription>
            Select a file to upload to the server
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <label htmlFor="file-upload" className="sr-only">Choose file</label>
            <input
              id="file-upload"
              type="file"
              className="block w-full text-sm text-slate-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-primary file:text-white
                hover:file:bg-primary/80
                cursor-pointer"
              onChange={handleFileChange}
            />
            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile || uploading}
              className="flex-shrink-0"
            >
              {uploading ? (
                <>
                  <Skeleton className="h-4 w-4 mr-2 rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </div>
          
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 flex items-start">
              <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Uploaded Files Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Media Preview</CardTitle>
          <CardDescription>
            View and manage your uploaded files
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6].map((_, i) => (
                <Skeleton key={i} className="h-48 w-full rounded-md" />
              ))}
            </div>
          ) : uploadedFiles.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No files have been uploaded yet</p>
              <p className="text-sm mt-2">Upload a file to see it here</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {uploadedFiles.map((file) => (
                <Card key={file.file_id} className="overflow-hidden">
                  <div className="relative h-48 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {file.metadata.type.startsWith('image/') ? (
                      <div className="relative w-full h-full">
                        <Image 
                          src={file.url} 
                          alt={file.metadata.originalName}
                          fill
                          style={{ objectFit: 'contain' }}
                        />
                      </div>
                    ) : file.metadata.type.startsWith('audio/') ? (
                      <div className="p-4 w-full">
                        <audio 
                          src={file.url} 
                          controls 
                          className="w-full"
                        />
                      </div>
                    ) : file.metadata.type.startsWith('video/') ? (
                      <video 
                        src={file.url} 
                        controls 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center">
                        <svg className="h-12 w-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="mt-2 text-sm text-muted-foreground">Document</p>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-medium truncate" title={file.metadata.originalName}>
                      {file.metadata.originalName}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {(file.metadata.size / 1024).toFixed(2)} KB • {file.metadata.type.split('/')[1]}
                    </p>
                    <div className="mt-2 flex justify-end">
                      <Button variant="outline" size="sm" asChild>
                        <a href={file.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
