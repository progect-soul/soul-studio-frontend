import { Storage } from '@google-cloud/storage';

// Google Cloud Storage configuration
const GCS_BUCKET_NAME = process.env.NEXT_PUBLIC_GCS_BUCKET_NAME || 'video-generation-agent-storage-578267602';
const GCS_PROJECT_ID = process.env.NEXT_PUBLIC_GCP_PROJECT_ID || 'gemini-423800';

// Initialize Google Cloud Storage client
let storage: Storage | null = null;

const initializeStorage = () => {
  if (!storage) {
    // In production, use service account key or workload identity
    // For development, you might need to set GOOGLE_APPLICATION_CREDENTIALS
    storage = new Storage({
      projectId: GCS_PROJECT_ID,
    });
  }
  return storage;
};

export interface UploadProgress {
  percentage: number;
  state: 'uploading' | 'processing' | 'complete' | 'error';
}

export interface UploadResult {
  success: boolean;
  fullPath?: string;
  publicUrl?: string;
  error?: string;
}

export interface ListResult {
  items: Array<{
    name: string;
    size: number;
    updated: string;
    contentType: string;
    publicUrl: string;
  }>;
  prefixes: string[];
}

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  updated: string;
  etag: string;
}

// File type validators
export const FileTypeValidators = {
  getSubDirectory: (file: File): string | null => {
    const type = file.type.toLowerCase();
    if (type.startsWith('image/')) return 'images';
    if (type.startsWith('video/')) return 'videos';
    if (type.startsWith('audio/')) return 'audio';
    if (type.includes('pdf') || type.includes('document')) return 'documents';
    return null;
  },

  isValidFileType: (file: File, allowedTypes: string[]): boolean => {
    return allowedTypes.some(type => file.type.toLowerCase().includes(type));
  },

  getMaxFileSize: (file: File): number => {
    const type = file.type.toLowerCase();
    if (type.startsWith('video/')) return 500 * 1024 * 1024; // 500MB for videos
    if (type.startsWith('image/')) return 50 * 1024 * 1024;  // 50MB for images
    if (type.startsWith('audio/')) return 100 * 1024 * 1024; // 100MB for audio
    return 10 * 1024 * 1024; // 10MB for other files
  }
};

// Storage path utilities
export const StoragePaths = {
  user: (userId: string, fileName: string, subDir?: string): string => {
    const sanitizedUserId = userId.replace(/[^a-zA-Z0-9-_]/g, '_');
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-_]/g, '_');
    
    if (subDir) {
      return `users/${sanitizedUserId}/${subDir}/${sanitizedFileName}`;
    }
    return `users/${sanitizedUserId}/${sanitizedFileName}`;
  },

  public: (fileName: string, subDir?: string): string => {
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-_]/g, '_');
    
    if (subDir) {
      return `public/${subDir}/${sanitizedFileName}`;
    }
    return `public/${sanitizedFileName}`;
  },

  temp: (sessionId: string, fileName: string): string => {
    const sanitizedSessionId = sessionId.replace(/[^a-zA-Z0-9-_]/g, '_');
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-_]/g, '_');
    return `temp/${sanitizedSessionId}/${sanitizedFileName}`;
  }
};

// Google Cloud Storage API implementation
export class GCSStorageApi {
  private bucket: any;
  private maxFileSize: number;
  private uploadTimeout: number;

  constructor(bucketName: string = GCS_BUCKET_NAME, options: {
    maxFileSize?: number;
    uploadTimeout?: number;
  } = {}) {
    const gcs = initializeStorage();
    this.bucket = gcs.bucket(bucketName);
    this.maxFileSize = options.maxFileSize || 100 * 1024 * 1024; // 100MB default
    this.uploadTimeout = options.uploadTimeout || 60000; // 60s default
  }

  async uploadFile(
    file: File,
    path: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    try {
      // Validate file size
      if (file.size > this.maxFileSize) {
        return {
          success: false,
          error: `File size ${file.size} exceeds maximum allowed size ${this.maxFileSize}`
        };
      }

      onProgress?.({ percentage: 0, state: 'uploading' });

      const fileRef = this.bucket.file(path);
      
      // Create upload stream
      const stream = fileRef.createWriteStream({
        metadata: {
          contentType: file.type,
          metadata: {
            originalName: file.name,
            uploadedAt: new Date().toISOString()
          }
        },
        resumable: file.size > 5 * 1024 * 1024, // Use resumable for files > 5MB
      });

      return new Promise((resolve) => {
        let uploadedBytes = 0;

        stream.on('progress', (progress: any) => {
          uploadedBytes = progress.bytesWritten;
          const percentage = (uploadedBytes / file.size) * 100;
          onProgress?.({ percentage, state: 'uploading' });
        });

        stream.on('error', (error: any) => {
          console.error('Upload error:', error);
          resolve({
            success: false,
            error: error.message
          });
        });

        stream.on('finish', async () => {
          try {
            onProgress?.({ percentage: 100, state: 'processing' });
            
            // Make the file publicly readable
            await fileRef.makePublic();
            
            const publicUrl = `https://storage.googleapis.com/${GCS_BUCKET_NAME}/${path}`;
            
            onProgress?.({ percentage: 100, state: 'complete' });
            
            resolve({
              success: true,
              fullPath: path,
              publicUrl
            });
          } catch (error: any) {
            resolve({
              success: false,
              error: error.message
            });
          }
        });

        // Convert File to ArrayBuffer and write to stream
        file.arrayBuffer().then(buffer => {
          stream.end(Buffer.from(buffer));
        }).catch(error => {
          resolve({
            success: false,
            error: error.message
          });
        });
      });

    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async listFiles(options: {
    prefix?: string;
    maxResults?: number;
  } = {}): Promise<ListResult> {
    try {
      const [files] = await this.bucket.getFiles({
        prefix: options.prefix,
        maxResults: options.maxResults || 100,
        delimiter: '/'
      });

      const items = files.map((file: any) => ({
        name: file.name,
        size: parseInt(file.metadata.size || '0'),
        updated: file.metadata.updated,
        contentType: file.metadata.contentType || 'application/octet-stream',
        publicUrl: `https://storage.googleapis.com/${GCS_BUCKET_NAME}/${file.name}`
      }));

      // Extract prefixes (folders)
      const prefixes: string[] = [];
      // Note: GCS API doesn't directly return prefixes like this, 
      // you might need to implement folder detection logic based on your needs

      return { items, prefixes };
    } catch (error: any) {
      throw new Error(`Failed to list files: ${error.message}`);
    }
  }

  async getDownloadURL(path: string): Promise<string> {
    try {
      // For public files, we can use the direct URL
      return `https://storage.googleapis.com/${GCS_BUCKET_NAME}/${path}`;
    } catch (error: any) {
      throw new Error(`Failed to get download URL: ${error.message}`);
    }
  }

  async getMetadata(path: string): Promise<FileMetadata> {
    try {
      const file = this.bucket.file(path);
      const [metadata] = await file.getMetadata();

      return {
        name: metadata.name,
        size: parseInt(metadata.size || '0'),
        type: metadata.contentType || 'application/octet-stream',
        updated: metadata.updated,
        etag: metadata.etag
      };
    } catch (error: any) {
      throw new Error(`Failed to get metadata: ${error.message}`);
    }
  }

  async deleteFile(path: string, options: { ignoreNotFound?: boolean } = {}): Promise<void> {
    try {
      const file = this.bucket.file(path);
      await file.delete({ ignoreNotFound: options.ignoreNotFound });
    } catch (error: any) {
      if (options.ignoreNotFound && error.code === 404) {
        return; // Ignore not found errors if requested
      }
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }
}

// Factory function to create GCS storage API instance
export const createGCSStorageApi = (bucketName?: string, options?: {
  maxFileSize?: number;
  uploadTimeout?: number;
}): GCSStorageApi => {
  return new GCSStorageApi(bucketName, options);
};

// Default export for the configured bucket
export const gcsStorage = new GCSStorageApi();
