import path from 'path'
import fs from 'fs'

import { Storage } from '@google-cloud/storage'

interface BucketFileLike {
  delete: () => Promise<void>
  save: (buffer: Buffer, options?: unknown) => Promise<void>
}

interface BucketLike {
  name: string
  getFiles: (options?: { prefix?: string; maxResults?: number }) => Promise<[any[], any?]>
  file: (filePath: string) => BucketFileLike
}

class NoopBucket implements BucketLike {
  name: string
  constructor(name: string) {
    this.name = name || 'noop-bucket'
  }
  async getFiles(_options?: { prefix?: string; maxResults?: number }): Promise<[any[], any?]> {
    return [[], undefined]
  }
  file() {
    return {
      async delete() {
        throw new Error('GCS not configured - delete operation is unavailable')
      },
      async save() {
        throw new Error('GCS not configured - save operation is unavailable')
      },
    }
  }
}

function normalizePrivateKey(key?: string) {
  if (!key) return key
  let k = key
  if ((k.startsWith('"') && k.endsWith('"')) || (k.startsWith("'") && k.endsWith("'"))) {
    k = k.substring(1, k.length - 1)
  }
  return k.replace(/\\n/g, '\n')
}

function resolveKeyFilename(maybeRelative?: string) {
  if (!maybeRelative) return undefined
  if (path.isAbsolute(maybeRelative)) return maybeRelative
  return path.resolve(process.cwd(), maybeRelative)
}

function buildStorage() {
  const projectId =
    process.env.GCP_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || process.env.NEXT_PUBLIC_GCP_PROJECT_ID
  const keyFilename = resolveKeyFilename(process.env.GOOGLE_APPLICATION_CREDENTIALS)
  const clientEmail = process.env.GOOGLE_CLOUD_CLIENT_EMAIL
  const privateKey = normalizePrivateKey(process.env.GOOGLE_CLOUD_PRIVATE_KEY)

  try {
    if (keyFilename && fs.existsSync(keyFilename)) {
      return new Storage({ projectId, keyFilename })
    }
    if (clientEmail && privateKey) {
      return new Storage({
        projectId,
        credentials: {
          client_email: clientEmail,
          private_key: privateKey,
        },
      })
    }
    return new Storage({ projectId })
  } catch (e) {
    console.warn('[GCS] Failed to initialize Storage client:', e)
    return undefined
  }
}

function buildBucket(): BucketLike {
  const bucketName =
    process.env.GCS_BUCKET_NAME || process.env.GOOGLE_CLOUD_STORAGE_BUCKET || process.env.NEXT_PUBLIC_GCS_BUCKET_NAME
  const storage = buildStorage()

  if (!bucketName || !storage) {
    return new NoopBucket(bucketName || 'noop-bucket')
  }

  try {
    const realBucket = storage.bucket(bucketName)
    return realBucket as unknown as BucketLike
  } catch (e) {
    console.warn('[GCS] Failed to access bucket, falling back to NoopBucket:', e)
    return new NoopBucket(bucketName)
  }
}

export const bucket: BucketLike = buildBucket()

export function isGCSAvailable(): boolean {
  const bucketName =
    process.env.GCS_BUCKET_NAME || process.env.GOOGLE_CLOUD_STORAGE_BUCKET || process.env.NEXT_PUBLIC_GCS_BUCKET_NAME
  if (!bucketName) {
    return false
  }

  const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS
  const hasKeyFile = !!keyFile && fs.existsSync(resolveKeyFilename(keyFile)!)
  const hasInlineCreds = !!process.env.GOOGLE_CLOUD_CLIENT_EMAIL && !!process.env.GOOGLE_CLOUD_PRIVATE_KEY
  return hasKeyFile || hasInlineCreds
}

export interface GCSAsset {
  name: string
  url: string
  size?: number
  contentType?: string
  updated?: string
  type: 'image' | 'audio' | 'video' | 'other'
}

export interface GCSSoundGroups {
  ambience: GCSAsset[]
  animals: GCSAsset[]
  sfx: GCSAsset[]
  vehicles: GCSAsset[]
  other: GCSAsset[]
  [category: string]: GCSAsset[]
}

export interface GCSAssetsByCategory {
  images: GCSAsset[]
  sounds: GCSSoundGroups
  other: GCSAsset[]
}

export type BucketFile = BucketFileLike
